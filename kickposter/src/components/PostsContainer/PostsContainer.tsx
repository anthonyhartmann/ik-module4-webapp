import React, { useEffect } from "react";
import Cookies from "js-cookie";
import "./PostsContainer.css";
import PostBox from "../Post/Post";
import { Post } from "../../types";
import { getPostsBackend, loadMoreData, setPostsBackend } from "../../utils";

type Props = {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  feedName: string;
};

const PostsContainer: React.FC<Props> = ({ posts, setPosts, feedName }) => {
  useEffect(() => {
    const savedPosition = Cookies.get("scrollPosition");
    const scrollPosition = Number(savedPosition);
    if (
      savedPosition !== undefined &&
      Number.isFinite(scrollPosition) &&
      scrollPosition > 0
    ) {
      window.scrollTo(0, scrollPosition);
    }

    const handleScroll = () => {
      Cookies.set("scrollPosition", String(window.scrollY), { expires: 7 });
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 20
      ) {
        setPosts(loadMoreData());
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [setPosts]);

  function handleLike(postId: number) {
    const updatedPosts = getPostsBackend().map((post) =>
      post.id === postId ? { ...post, likeCount: post.likeCount + 1 } : post
    );
    setPostsBackend(updatedPosts);
    setPosts(updatedPosts);
  }

  const postElements = posts.map((post) => (
    <PostBox
      {...post}
      key={post.id}
      onLike={() => handleLike(post.id)}
    />
  ));

  return (
    <div className="Posts-container">
      <div className="Posts-title">{feedName || "Your feed"}</div>
      {postElements}
      <button type="button" onClick={() => setPosts(loadMoreData())}>
        Load more
      </button>
    </div>
  );
};

export default PostsContainer;
