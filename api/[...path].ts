/// <reference path="../backend/src/types/express.d.ts" />
import { initApi } from '../backend/src/app';
let appPromise: ReturnType<typeof initApi> | undefined;
export default async function handler(req:any,res:any):Promise<void>{
 if(req.url?.split('?')[0]==='/api/health'){res.status(200).json({status:'ok',service:'cici-gyde-hms-api',mode:'demo',time:new Date().toISOString()});return;}
 appPromise??=initApi();const app=await appPromise;return app(req,res);
}
