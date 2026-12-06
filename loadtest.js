import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';

// Run with:
//   k6 run loadtest.js
// Optional overrides:
//   k6 run -e URL=http://localhost:8888/api/v1/roles/create -e VUS=200 loadtest.js
const URL = __ENV.URL || 'http://localhost:8888/api/v1/roles/create';
const VUS = Number(__ENV.VUS || 100);
const TOTAL_REQUESTS = 50000;

const params = {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzk2Mzc4MTE5LCJleHAiOjE3OTYzODg5MTl9.UXoGq4cmd4gYWNJPbDc5vmdlyuz5gNO8n_1ymMMHQtA',
  },
};

export const options = {
  scenarios: {
    create_roles: {
      // Exactly TOTAL_REQUESTS iterations, shared among all VUs.
      // Faster VUs simply pick up more of the work.
      executor: 'shared-iterations',
      vus: VUS,
      iterations: TOTAL_REQUESTS,
      maxDuration: '30m', // safety cap: the test stops here even if not finished
    },
  },
};

export default function () {
  // Global, unique, 1-based index: Role1 ... Role100000
  const index = exec.scenario.iterationInTest + 1;

  const res = http.post(URL, JSON.stringify({ title: `Role${index}` }), params);

  check(res, {
    'status is 2xx': (r) => r.status >= 200 && r.status < 300,
  });
}
