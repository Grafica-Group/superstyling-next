// The workerd module the contact route imports; the OpenNext bundle leaves `cloudflare:*` to the runtime.
declare module 'cloudflare:email' {
  export class EmailMessage { constructor(from: string, to: string, raw: string); }
}
