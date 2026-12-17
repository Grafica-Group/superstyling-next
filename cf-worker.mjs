// cf-worker.mjs: the Worker's entry. OpenNext's handler renders; worker/edge.mjs decides what reaches it and finishes its answer
// (headers, the client runtime removed, addresses, the 404 page). Static files are answered by the platform before this runs.
import { default as handler } from './.open-next/worker.js';
import { serve } from './worker/edge.mjs';

export default {
  fetch(request, env, ctx) {
    return serve(handler, request, env, ctx);
  },
};
