// Compare horizontal and vertical edges with local tolerance for camera error.
// Input is a stream of pairs of 640x400 grayscale images.
#include <cstdio>
#include <cuda_runtime.h>
constexpr int W=640, H=400, N=W*H;

__device__ int edge(const unsigned char* a, int i) {
    int x=abs(int(a[i+2])-a[i-2]), y=abs(int(a[i+2*W])-a[i-2*W]);
    return max(x,y)<40 ? 0 : (x>y ? 1 : 2);
}

__global__ void compare(const unsigned char* images, int* counts) {
    int i=blockIdx.x*blockDim.x+threadIdx.x;
    int x=i%W, y=i/W;
    // Discard borders and the capture vehicle in the lower foreground.
    if(x<10 || x>=W-10 || y<10 || y>=320) return;
    for(int side=0;side<2;side++) {
        int direction=edge(images+side*N,i);
        if(!direction) continue;
        atomicAdd(counts+2*side,1);
        bool found=false;
        for(int dy=-7;dy<=7 && !found;dy++)
            for(int dx=-7;dx<=7;dx++)
                if(edge(images+(1-side)*N,i+dy*W+dx)==direction) {found=true;break;}
        if(found) atomicAdd(counts+2*side+1,1);
    }
}
#define CHECK(call) if((call)!=cudaSuccess) return 1
int main() {
    unsigned char raw[2*N], *images;
    int result[4], *counts;
    CHECK(cudaMalloc(&images,sizeof raw));
    CHECK(cudaMalloc(&counts,sizeof result));
    while(size_t n=fread(raw,1,sizeof raw,stdin)) {
        if(n!=sizeof raw) return 2;
        CHECK(cudaMemcpy(images,raw,sizeof raw,cudaMemcpyHostToDevice));
        CHECK(cudaMemset(counts,0,sizeof result));
        compare<<<(N+255)/256,256>>>(images,counts);
        CHECK(cudaMemcpy(result,counts,sizeof result,cudaMemcpyDeviceToHost));
        printf("%d %d %d %d\n",result[0],result[1],result[2],result[3]);
        fflush(stdout);
    }
    return ferror(stdin);
}
