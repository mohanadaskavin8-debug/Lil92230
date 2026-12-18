import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Video } from '@/content';
import { lockScroll } from '@/lib/scroll';

const PlayContext = createContext<(video: Video) => void>(() => {});

/** Opens any video in the full-screen player. */
export const usePlayVideo = () => useContext(PlayContext);

const EASE = [0.76, 0, 0.24, 1] as const;

export function VideoProvider({ children }: { children: ReactNode }) {
  const [video, setVideo] = useState<Video | null>(null);

  const play = useCallback((next: Video) => {
    setVideo(next);
    lockScroll(true);
  }, []);

  const close = useCallback(() => {
    setVideo(null);
    lockScroll(false);
  }, []);

  return (
    <PlayContext.Provider value={play}>
      {children}
      <Dialog.Root open={video !== null} onOpenChange={(open) => !open && close()}>
        <AnimatePresence>
          {video && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-[80] bg-night"
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                  exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  className="fixed inset-0 z-[81] flex items-center justify-center px-[var(--pad)] py-6 outline-none"
                  onClick={(e) => e.target === e.currentTarget && close()}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.35, duration: 0.4 } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                >
                  <div className="w-full max-w-[min(72rem,calc((100svh-9rem)*16/9))]">
                    <div className="mb-4 flex items-end justify-between gap-6 text-plate md:mb-6">
                      <div className="min-w-0">
                        <p className="text-meta text-pale">{video.note}</p>
                        <Dialog.Title className="display wd mt-1 truncate text-[clamp(1.75rem,4.4vw,4rem)] font-[780] [--wd:100]">
                          {video.title}
                          {video.feat && (
                            <span className="text-pale"> feat. {video.feat}</span>
                          )}
                        </Dialog.Title>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={`https://www.youtube.com/watch?v=${video.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="hidden h-11 items-center border border-plate/30 px-4 text-meta font-semibold transition-colors hover:border-plate hover:bg-plate hover:text-night sm:inline-flex"
                        >
                          Open on YouTube
                        </a>
                        <Dialog.Close
                          className="grid size-11 place-items-center bg-plate text-night transition-colors hover:bg-white"
                          aria-label="Close video"
                        >
                          <X className="size-5" strokeWidth={2.5} />
                        </Dialog.Close>
                      </div>
                    </div>
                    <motion.div
                      className="aspect-video w-full overflow-hidden bg-panel"
                      initial={{ clipPath: 'inset(48% 0% 48% 0%)' }}
                      animate={{
                        clipPath: 'inset(0% 0% 0% 0%)',
                        transition: { delay: 0.45, duration: 0.9, ease: EASE },
                      }}
                      exit={{ clipPath: 'inset(48% 0% 48% 0%)', transition: { duration: 0.4, ease: EASE } }}
                    >
                      <iframe
                        className="size-full"
                        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </motion.div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </PlayContext.Provider>
  );
}
