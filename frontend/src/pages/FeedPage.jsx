import { Alert, Box, Button, Card, Typography } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import BottomNav from '../components/BottomNav.jsx';
import FeedTabs from '../components/FeedTabs.jsx';
import InfiniteScroll from '../components/InfiniteScroll.jsx';
import PostCard from '../components/PostCard.jsx';
import PostComposer from '../components/PostComposer.jsx';
import PostSkeleton from '../components/PostSkeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';

const TABS = [
  { value: 'latest', label: 'All Posts' },
  { value: 'likes', label: 'Most Liked' },
  { value: 'comments', label: 'Most Commented' },
];
const MINE = { value: 'mine', label: 'My Posts' };

export default function FeedPage() {
  const { user, restoring } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const composer = useRef(null);
  const [slow, setSlow] = useState(false);

  // The tab lives in the URL, so reload and the back button keep it.
  const tabs = user ? [...TABS, MINE] : TABS;
  const view = tabs.some((tab) => tab.value === params.get('view')) ? params.get('view') : 'latest';
  const mine = view === 'mine';

  const { posts, status, hasMore, loadMore, updatePost, addPost, removePost } = useFeed({
    sort: mine ? 'latest' : view,
    author: mine ? user._id : undefined,
    viewerId: user?._id,
    enabled: !restoring,
  });

  // Free hosting sleeps when idle; explain the wait instead of looking broken.
  const firstLoad = (restoring || status === 'loading') && posts.length === 0;
  useEffect(() => {
    if (!firstLoad) return undefined;
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [firstLoad]);

  const goToLogin = useCallback(() => navigate('/login'), [navigate]);
  const changeView = (next) => {
    setParams(next === 'latest' ? {} : { view: next });
    window.scrollTo({ top: 0 });
  };
  // A new post has no likes yet, so the ranked tabs hand over to the main feed.
  const onCreated = (post) => (view === 'latest' || mine ? addPost(post) : changeView('latest'));
  const openComposer = () => {
    if (!user) return goToLogin();
    window.scrollTo({ top: 0 });
    return composer.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <Button
        href="#feed"
        variant="contained"
        sx={{ position: 'fixed', top: 8, left: 8, zIndex: 'tooltip', transform: 'translateY(-80px)', '&:focus': { transform: 'none' } }}
      >
        Skip to posts
      </Button>
      <AppHeader />
      <Box
        component="main"
        sx={{ maxWidth: 560, mx: 'auto', px: { xs: 1.5, sm: 0 }, pt: 2, pb: { xs: 13, sm: 5 }, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}
      >
        {user && <PostComposer inputRef={composer} onCreated={onCreated} />}
        <Box id="feed" tabIndex={-1} sx={{ scrollMarginTop: 72, outline: 0, minWidth: 0 }}>
          <FeedTabs tabs={tabs} value={view} onChange={changeView} />
        </Box>

        {slow && <Alert severity="info">Waking up the server. The first load can take up to a minute.</Alert>}

        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            user={user}
            onUpdate={updatePost}
            onRemove={removePost}
            onLoginNeeded={goToLogin}
          />
        ))}

        {(restoring || status === 'loading') && (
          <>
            <PostSkeleton />
            {firstLoad && <PostSkeleton />}
          </>
        )}
        {status === 'error' && (
          <Alert severity="error" action={<Button color="inherit" onClick={loadMore}>Try again</Button>}>
            Posts could not be loaded.
          </Alert>
        )}
        {status === 'ready' && posts.length === 0 && (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h2">{mine ? 'You have not posted yet' : 'No posts yet'}</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
              {mine ? 'Your posts will be listed here.' : 'Be the first to share something.'}
            </Typography>
            <Button variant="contained" onClick={openComposer}>
              Create a post
            </Button>
          </Card>
        )}
        {hasMore && <InfiniteScroll onReach={loadMore} />}
        {status === 'ready' && !hasMore && posts.length > 0 && (
          <Typography sx={{ textAlign: 'center', color: 'text.secondary', fontSize: 14 }}>
            You have reached the end
          </Typography>
        )}
      </Box>
      <BottomNav
        view={view}
        onHome={() => changeView('latest')}
        onCreate={openComposer}
        onMine={() => (user ? changeView('mine') : goToLogin())}
      />
    </>
  );
}
