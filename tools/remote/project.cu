// Optional Node-API backend for tools/screen.mjs. One thread per output texel.
// Match the double precision camera model in src/projection.ts. Build without FMA.
#include <node_api.h>
#include <cuda_runtime.h>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <algorithm>

using Byte = unsigned char;
struct Geometry {
    double width, height, w, h;
    double ax, az, sx, sz, roof, bottom;
    double x, y, z, heading;
    double mode, frame[9], focal, k1, k2, aspect;
};
static_assert(sizeof(Geometry) == 28 * sizeof(double));

__global__ void rectify(const Byte* src, Byte* dest, int* invalid, Geometry g) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    int j = blockIdx.y * blockDim.y + threadIdx.y;
    if (i >= g.w || j >= g.h) return;
    constexpr double pi = 3.14159265358979323846;
    double t = (i + .5) / g.w;
    double x = g.ax + g.sx * t - g.x;
    double y = g.roof - (j + .5) * (g.roof - g.bottom) / g.h - g.y;
    double z = g.az + g.sz * t - g.z;
    double u, v;
    if (g.mode == 0) {
        u = .5 + atan2(z, x) / (2 * pi) - (g.heading - 80.96) / 360;
        v = .5 + atan2(y, hypot(x,z)) / pi;
    } else {
        const double *r = g.frame;
        double right = r[0]*x + r[1]*y + r[2]*z;
        double down  = r[3]*x + r[4]*y + r[5]*z;
        double front = r[6]*x + r[7]*y + r[8]*z;
        if (g.mode == 1) {
            u = .5 + atan2(right, front) / (2 * pi);
            v = .5 - atan2(down, hypot(right,front)) / pi;
        } else {
            if (front <= 0) { atomicExch(invalid,1); return; }
            double radius = hypot(right,down) / front;
            double a = g.mode == 3 ? atan(radius) : radius;
            double a2 = a*a, a4 = a2*a2;
            double f = g.focal * (1 + g.k1*a2 + g.k2*a4) * (radius ? a/radius : 1);
            u = .5 + f * right * fmax(1.,1/g.aspect) / front;
            v = .5 - f * down * fmax(1.,g.aspect) / front;
            if (!(1 + 3*g.k1*a2 + 5*g.k2*a4 > 0 &&
                    u >= .002 && u <= .998 && v >= .002 && v <= .998)) {
                atomicExch(invalid,1);
                return;
            }
        }
    }
    if (!isfinite(u) || !isfinite(v)) { atomicExch(invalid,1); return; }
    int width = int(g.width);
    double px = (u - floor(u)) * width, py = fmax(0.,fmin(g.height - 1.001,(1-v)*g.height));
    int ix = int(px) % width, iy = int(py);
    int l = (ix + iy*width)*3, r = ((ix+1)%width + iy*width)*3;
    double s = px-floor(px), b = py-iy;
    for (int c=0; c<3; c++) {
        double upper = src[l+c]*(1-s)+src[r+c]*s;
        double lower = src[l+c+width*3]*(1-s)+src[r+c+width*3]*s;
        dest[(i+int(g.w)*j)*3+c] = Byte(floor(upper*(1-b)+lower*b+.5));
    }
}

static napi_value fail(napi_env env, const char* reason) {
    napi_throw_error(env, nullptr, reason);
    return nullptr;
}

#define GPU(call) do { if ((call) != cudaSuccess) return fail(env,"CUDA wall projection failed"); } while(0)

// One single-threaded Node process owns a reusable allocation. Only one source
// image is resident on the GPU and a single CUDA stream serializes these calls.
static napi_value project(napi_env env, napi_callback_info info) {
    size_t argc=3, sizes[3]{};
    void* data[3]{};
    napi_value args[3], value;
    if (napi_get_cb_info(env,info,&argc,args,nullptr,nullptr)!=napi_ok || argc!=3)
        return fail(env,"Expected input, output and geometry buffers");
    for(int i=0;i<3;i++)
        if(napi_get_buffer_info(env,args[i],&data[i],&sizes[i])!=napi_ok || !data[i])
            return fail(env,"Expected a buffer");
    if (sizes[2]!=sizeof(Geometry)) return fail(env,"Invalid geometry");
    Geometry g;
    std::memcpy(&g,data[2],sizeof(g));
    for (double d : {g.width,g.height,g.w,g.h})
        if (!(d >= 2 && d <= 25000 && d==std::floor(d))) return fail(env,"Invalid dimensions");
    if(sizes[0]!=g.width*g.height*3 || sizes[1]!=g.w*g.h*3 || g.w>1200 || g.h>1200)
        return fail(env,"Invalid pixel buffer length");
    static Byte *src=nullptr, *dst=nullptr;
    static int *bad=nullptr;
    static size_t capacity=0;
    static napi_ref last=nullptr;
    bool cached=false;
    if(last) {
        napi_value old;
        napi_get_reference_value(env,last,&old);
        napi_strict_equals(env,old,args[0],&cached);
    }
    if(!cached) {
        if (last) { napi_delete_reference(env,last); last=nullptr; }
        if(sizes[0]>capacity) {
            if(src) GPU(cudaFree(src));
            src=nullptr;
            capacity=0;
            GPU(cudaMalloc(&src,sizes[0]));
            capacity=sizes[0];
        }
        GPU(cudaMemcpy(src,data[0],sizes[0],cudaMemcpyHostToDevice));
        napi_create_reference(env,args[0],1,&last);
    }
    if(!dst) GPU(cudaMalloc(&dst,1200*1200*3));
    if(!bad) GPU(cudaMalloc(&bad,sizeof(int)));
    GPU(cudaMemset(bad,0,sizeof(int)));
    rectify<<<dim3((int(g.w)+31)/32,(int(g.h)+7)/8),dim3(32,8)>>>(src,dst,bad,g);
    GPU(cudaGetLastError());
    int invalid=0;
    GPU(cudaMemcpy(&invalid,bad,sizeof(int),cudaMemcpyDeviceToHost));
    if (!invalid) GPU(cudaMemcpy(data[1],dst,sizes[1],cudaMemcpyDeviceToHost));
    napi_get_boolean(env,!invalid,&value);
    return value;
}

NAPI_MODULE_INIT() {
    napi_value fn;
    napi_create_function(env,"project",NAPI_AUTO_LENGTH,project,nullptr,&fn);
    return fn;
}
