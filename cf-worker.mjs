// cf-worker.mjs: the Worker's entry. OpenNext's handler renders; worker/edge.mjs decides what reaches it and finishes its answer
// (headers, the client runtime removed, addresses, the 404 page). Static files are answered by the platform before this runs.
// EmailMessage is imported here, where wrangler resolves `cloudflare:email`, and handed to the contact Route Handler under the
// symbol in lib/email-message.ts: the Next server bundle cannot load that module itself.
import { EmailMessage } from 'cloudflare:email';
import { default as handler } from './.open-next/worker.js';
import * as data from './.open-next/edge-data.mjs'; // written by scripts/edge-data.mjs: build with `npm run cf:build`
import { serve } from './worker/edge.mjs';

globalThis[Symbol.for('superstyling.EmailMessage')] = EmailMessage;

export default {
  fetch(request, env, ctx) {
    return serve(handler, request, env, ctx, data);
  },
};
