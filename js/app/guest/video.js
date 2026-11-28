import { progress } from './progress.js';

export const video = (() => {

    /**
     * @returns {Promise<void>}
     */
    const load = () => {
        const wrap = document.getElementById('video-love-stroy');
        const src = wrap?.getAttribute('data-src');
        if (!src) {
            wrap?.remove();
            progress.complete('video', true);
            return Promise.resolve();
        }

        const vid = document.createElement('video');
        vid.className = wrap.getAttribute('data-vid-class') ?? '';
        vid.loop = true;
        vid.muted = true;
        vid.controls = true;
        vid.autoplay = false;
        vid.playsInline = true;
        vid.preload = 'metadata';
        vid.disableRemotePlayback = true;
        vid.disablePictureInPicture = true;
        vid.controlsList = 'noremoteplayback nodownload noplaybackrate';

        return new Promise((resolve) => {
            let settled = false;
            let observer = null;

            /**
             * @param {boolean} [skip=false]
             * @returns {void}
             */
            const complete = (skip = false) => {
                if (!settled) {
                    settled = true;
                    progress.complete('video', skip);
                    resolve();
                }
            };

            vid.addEventListener('error', () => {
                observer?.disconnect();
                vid.pause();
                wrap.remove();
                complete(true);
            }, { once: true });

            vid.addEventListener('loadedmetadata', () => {
                if (settled) {
                    return;
                }

                observer = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            // Autoplay may be denied; native controls still allow a user to play.
                            vid.play().catch(() => { /* Keep the controls available for a user gesture. */ });
                        } else {
                            vid.pause();
                        }
                    });
                });
                observer.observe(vid);
                document.getElementById('video-love-stroy-loading')?.remove();
                complete();
            }, { once: true });

            // Preserve the original URL so WebKit can issue its own media range requests.
            vid.src = src;
            wrap.appendChild(vid);
            vid.load();
        });
    };

    /**
     * @returns {object}
     */
    const init = () => {
        progress.add();
        return { load };
    };

    return { init };
})();
