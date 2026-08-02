/* Guardado de traducciones propias en el navegador (IndexedDB, con respaldo en memoria).
   Parte de BibliaEPUB — https://github.com/LucasMauch/biblia-epub */

const MEM = {};            // respaldo si IndexedDB no está disponible
export const Almacen = {
  db:null, roto:false,
  async abrir(){
    if(this.db) return this.db;
    if(this.roto || !self.indexedDB) throw new Error("sin IndexedDB");
    try{
      this.db = await new Promise((res,rej)=>{
        const r = indexedDB.open("planBiblia",1);
        r.onupgradeneeded = ()=>{
          const d=r.result;
          if(!d.objectStoreNames.contains("biblias")) d.createObjectStore("biblias");
          if(!d.objectStoreNames.contains("meta")) d.createObjectStore("meta");
        };
        r.onsuccess=()=>res(r.result);
        r.onerror=()=>rej(r.error);
        r.onblocked=()=>rej(new Error("bloqueado"));
      });
      return this.db;
    }catch(e){ this.roto=true; throw e; }
  },
  async tx(tienda,modo,fn){
    const d = await this.abrir();
    return new Promise((res,rej)=>{
      const t=d.transaction(tienda,modo), q=fn(t.objectStore(tienda));
      q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error);
    });
  },
  async guardar(clave,meta,datos){
    try{
      await this.tx("biblias","readwrite",o=>o.put(datos,clave));
      await this.tx("meta","readwrite",o=>o.put(meta,clave));
    }catch(e){ MEM[clave]={meta,datos}; }
  },
  async leer(clave){
    try{ return await this.tx("biblias","readonly",o=>o.get(clave)); }
    catch(e){ return MEM[clave] && MEM[clave].datos; }
  },
  async borrar(clave){
    try{
      await this.tx("biblias","readwrite",o=>o.delete(clave));
      await this.tx("meta","readwrite",o=>o.delete(clave));
    }catch(e){}
    delete MEM[clave];
  },
  async listar(){
    try{ return (await this.tx("meta","readonly",o=>o.getAll()))||[]; }
    catch(e){ return Object.values(MEM).map(x=>x.meta); }
  }
};
