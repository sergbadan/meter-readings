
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
                theme_color: '#333333',
                background_color: '#f5f5f5',
                display: 'standalone',
                orientation: 'portrait',

                icons: [
                    {
                        src: 'icons/icon.svg',
                        sizes: 'any',
                        type: 'image/svg+xml',
                        purpose: 'any'
                    }
                ]
            }
        })
    ]
});
