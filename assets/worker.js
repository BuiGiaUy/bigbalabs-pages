// The interpreter and its stdlib are prepended by the parent before the worker is created.
self.onmessage = ({data:code})=>{
  let out="";
  Sk.configure({
    __future__:Sk.python3,
    read:f=>{if(!Object.hasOwn(Sk.builtinFiles.files,f))throw Error("MissingFile");return Sk.builtinFiles.files[f]},
    output:s=>{if(out.length+s.length>12000)throw Error("OutputLimit");out+=s},
    execLimit:2500
  });
  Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody("<stdin>",false,code,true))
  .then(module=>{
    const numbers={};
    for(const name of ["tong","da_xem","toc_do","can","phut_ranh","du","con_lai"]){
      const value=module.$d[name];
      if(value && typeof value.v==="number" && Number.isFinite(value.v)) numbers[name]=value.v;
    }
    postMessage({out,numbers});
  }).catch(e=>postMessage({error:String(e).slice(0,700)}));
};
