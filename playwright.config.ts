import { defineConfig } from '@playwright/test'
// Uses the locally installed Chrome; no browser download needed. BASE_URL overrides the target (e.g. production).
export default defineConfig({
 testDir:'e2e',timeout:60_000,
 use:{baseURL:process.env.BASE_URL??'http://127.0.0.1:4176',channel:'chrome'},
 webServer:process.env.BASE_URL?undefined:{command:'npm run preview -- --port 4176 --strictPort',url:'http://127.0.0.1:4176',reuseExistingServer:true},
})
