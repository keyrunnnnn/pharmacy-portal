import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Default configuration works with Cloudflare Workers / Pages
  // Enable R2 incremental cache later if needed for ISR pages.
});
