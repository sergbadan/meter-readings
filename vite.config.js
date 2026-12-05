
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    base: '/meter-readings/',

    server: {
        port: 5174,
        strictPort: true
    },

    plugins: [
        VitePWA({
            registerType: 'autoUpdate',

            manifest: {
                name: 'Meter Readings',
                short_name: 'Meter Readings',
                description: 'Track and manage meter readings',

                start_url: '/meter-readings/',
                scope: '/meter-readings/',

                theme_color: '#333333',
                background_color: '#f5f5f5',

                display: 'standalone',
                orientation: 'portrait',

                icons: [
                    {
                        src: 'icons/icon-192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any'
                    },
                    {
                        src: 'icons/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any'
                    },
                    {
                        src: 'icons/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'maskable'
                    }
                ]
            }
        })
    ]
});
