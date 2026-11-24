/** Compress a UTF-8 evidence payload with the browser's native gzip stream. */
export async function gzipEvidenceText(text){
  if(typeof text!=='string')throw new TypeError('Evidence payload must be text.');
  if(typeof CompressionStream!=='function')throw new Error('This browser does not support native gzip evidence compression.');
  const compressed=new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(compressed,{headers:{'Content-Type':'application/gzip'}}).blob();
}
