import { MotionConfig } from 'framer-motion';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import Home from '@/pages/home';
import NotFound from '@/pages/not-found';
import { VideoProvider } from '@/components/site/video-player';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <VideoProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Switch>
            <Route path="/" component={Home} />
            <Route component={NotFound} />
          </Switch>
        </WouterRouter>
      </VideoProvider>
    </MotionConfig>
  );
}
