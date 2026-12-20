// Better Auth 設定：帳戶資料存在同一個 D1（綁定名稱 DB），表格見 drizzle/0008_auth.sql。
// 需要的秘密設定：BETTER_AUTH_SECRET、BETTER_AUTH_URL、GOOGLE_CLIENT_ID、GOOGLE_CLIENT_SECRET。
import {betterAuth} from 'better-auth'

export function authFor(env){
 return betterAuth({
  database:env.DB,
  secret:env.BETTER_AUTH_SECRET,
  baseURL:env.BETTER_AUTH_URL,
  socialProviders:{google:{clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET,prompt:'select_account'}},
  session:{expiresIn:60*60*24*30,updateAge:60*60*24}
 })
}

export const betterAuthGate={
 handler:(req,env)=>authFor(env).handler(req),
 userOf:async(req,env)=>(await authFor(env).api.getSession({headers:req.headers}))?.user?.id||null
}
