import { progress } from './progress.js';

export const audio = (() => {

    const statePlay = '<i class="fa-solid fa-circle-pause spin-button"></i>';
    const statePause = '<i class="fa-solid fa-circle-play"></i>';

    /**
     * @param {boolean} [playOnOpen=true]
     * @returns {void}
     */
    const load = (playOnOpen = true) => {

        const url = document.body.getAttribute('data-audio');
        if (!url) {
            progress.complete('audio', true);
            return;
        }

        /**
         * @type {HTMLAudioElement|null}
         */
        let audioEl = null;
        const music = document.getElementById('button-music');
        let isPlay = false;
        let audioAvailable = true;

        try {
            audioEl = new Audio();
            audioEl.loop = true;
            audioEl.muted = false;
            audioEl.autoplay = false;
            audioEl.controls = false;
            audioEl.addEventListener('error', () => {
                audioAvailable = false;
                audioEl.pause();
                music?.classList.add('d-none');
            }, { once: true });
            // Let the browser stream the original URL; WebKit can reject cached blob URLs.
            audioEl.src = url;

            progress.complete('audio');
        } catch {
            progress.complete('audio', true);
            return;
        }

        /**
         * @returns {Promise<void>}
         */
        const play = async () => {
            if (!audioAvailable || !navigator.onLine || !music) {
                return;
            }

            music.disabled = true;
            try {
                await audioEl.play();
                isPlay = true;
                music.disabled = false;
                music.innerHTML = statePlay;
            } catch {
                isPlay = false;
                music.disabled = false;
                music.innerHTML = statePause;
            }
        };

        /**
         * @returns {void}
         */
        const pause = () => {
            isPlay = false;
            audioEl.pause();
            music.innerHTML = statePause;
        };

        document.addEventListener('undangan.open', () => {
            if (!music || !audioAvailable) {
                return;
            }

            music.classList.remove('d-none');

            if (playOnOpen) {
                play();
            }
        });

        music?.addEventListener('offline', pause);
        music?.addEventListener('click', () => isPlay ? pause() : play());
    };

    /**
     * @returns {object}
     */
    const init = () => {
        progress.add();

        return {
            load,
        };
    };

    return {
        init,
    };
})();
