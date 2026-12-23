export async function loadIndex<T>(name: string): Promise<T> {
  const response = await fetch('./audit/' + name + '.json.gz')
  if (!response.ok) throw Error('Street index unavailable')
  const blob = await response.blob()
  const compressed = new Uint8Array(await blob.slice(0, 2).arrayBuffer())[0] === 31
  return JSON.parse(
    compressed
      ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()
      : await blob.text(),
  )
}
