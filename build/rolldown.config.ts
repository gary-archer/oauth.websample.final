import {randomUUID} from 'node:crypto';
import {defineConfig, type RolldownOptions} from 'rolldown';
import {buildCss, copyFiles, finalizeBundles, notifyBrowser, writeIndexHtml} from './plugins.js';

// Set base values and use the watch flag to distinguish between development v production builds
const isDevelopment = process.env.ROLLDOWN_WATCH === 'true';
const buildId = randomUUID().slice(0, 8);
const outputFolder = 'dist';

// Get the correct configuration file for development
const developmentConfigurationFile = process.env.DOCKERTOKENHANDLER === 'true'
    ? './deployment/environments/dev-dockertokenhandler/spa.config.json'
    : './deployment/environments/dev/spa.config.json';

// dprint-ignore
const options: RolldownOptions = {

    platform: 'browser',

    // Prevents Rolldown from throwing UNSUPPORTED_FEATURE on .css imports
    moduleTypes: {
        '.css': 'js',
    },

    transform: {
        target: 'es2020',
        define: {
            IS_DEBUG: JSON.stringify(isDevelopment),
        },
    },

    input: 'src/index.tsx',
    output: {

        // Output ECMAScript modules
        dir: outputFolder,
        format: 'esm',
        minify: !isDevelopment,

        // Define chunks names for the entry point app chunk, and any initial chunks referenced in index.html
        entryFileNames: isDevelopment ? 'app.bundle.js' : `app.${buildId}.bundle.js`,
        chunkFileNames: isDevelopment ? '[name].bundle.js' : `[name].${buildId}.bundle.js`,
        manualChunks: (id: string) => {

            if (!id.includes('node_modules')) {
                return null;
            }

            return 'vendor';
        },

        // Enable source maps for debugging and decompiling exception stack traces
        sourcemap: true,
    },

    watch: {
        clearScreen: false,
    },

    // Suppress benign React warnings
    onwarn(warning: any, warn: any) {

        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) {
            return;
        }

        warn(warning);
    },

    plugins: [

        // Build CSS, and minimize it for production builds
        buildCss(isDevelopment, buildId),

        // Copy these static files to the output folder when a build completes
        copyFiles(outputFolder, [
            'favicon.ico',
            'index.html',
        ]),

        ...(isDevelopment ? [

            // Implement live reload and copy the correct configuration file
            copyFiles(outputFolder, [developmentConfigurationFile]),
            notifyBrowser(),

        ] : [

            // For production builds, adjust bundle output and write the final index.html file
            finalizeBundles(),
            writeIndexHtml(buildId, outputFolder),
        ]),
    ],
};

export default defineConfig(options);
