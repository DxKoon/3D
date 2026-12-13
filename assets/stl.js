// Wrap triangle soup in a temporary GLB for model-viewer. Keep the source unchanged.
function convert(buffer){
 const d=new DataView(buffer)
 const count=d.byteLength>=84?d.getUint32(80,true):0
 let p
 if(count && 84+count*50<=d.byteLength){
  p=new Float32Array(count*9)
  for(let f=0;f<count;f++)
   for(let j=0;j<9;j++)p[f*9+j]=d.getFloat32(96+50*f+j*4,true)
 }else{
  const text=new TextDecoder().decode(buffer)
  const pattern=/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi
  let n=0
  while(pattern.exec(text))n++
  if(!n||n%3)throw Error('STL')
  p=new Float32Array(n*3)
  let m,i=0
  while((m=pattern.exec(text)))for(let k=1;k<=3;k++)p[i++]=Number(m[k])
 }
 const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
 for(let i=0;i<p.length;i++){
  const k=i%3,x=p[i]
  if(!Number.isFinite(x))throw Error('STL')
  min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x)
 }
 const scale=Math.max(...max.map((x,i)=>x-min[i]))
 if(!scale)throw Error('STL')
 const center=min.map((x,i)=>(x+max[i])/2)
 for(let i=0;i<p.length;i++)p[i]=(p[i]-center[i%3])/scale
 for(let k=0;k<3;k++){
  min[k]=Math.fround((min[k]-center[k])/scale)
  max[k]=Math.fround((max[k]-center[k])/scale)
 }
 const size=p.byteLength
 const json=JSON.stringify({
  asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],
  nodes:[{mesh:0,rotation:[-Math.SQRT1_2,0,0,Math.SQRT1_2]}],
  meshes:[{primitives:[{attributes:{POSITION:0},material:0}]}],
  materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[.68,.68,.68,1],metallicFactor:0,roughnessFactor:.72}}],
  buffers:[{byteLength:size}],bufferViews:[{buffer:0,byteLength:size,target:34962}],
  accessors:[{bufferView:0,componentType:5126,count:p.length/3,type:'VEC3',min,max}]
 })
 const len=Math.ceil(json.length/4)*4
 return new Blob([new Uint32Array([0x46546c67,2,28+len+size,len,0x4e4f534a]),json.padEnd(len),new Uint32Array([size,0x004e4942]),p],{type:'model/gltf-binary'})
}
self.onmessage=async({data})=>{
 try{
  const response=await fetch(data)
  if(!response.ok)throw Error()
  self.postMessage(convert(await response.arrayBuffer()))
 }catch{self.postMessage(null)}
}
