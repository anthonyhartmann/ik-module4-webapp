import React, { useState } from "react";
import "./PostsContainer.css";
import PostBox from "../Post/Post";
import { Post } from "../../types";
import { getPostsBackend, loadMoreData, setPostsBackend } from "../../utils";

const PostsContainer: React.FC = () => {
  const [posts, setPosts] = useState<Array<Post>>(() => getPostsBackend());

  function handleLike(postId: number) {
    const updatedPosts = posts.map((post) =>
      post.id === postId ? { ...post, likeCount: post.likeCount + 1 } : post
    );
    setPosts(updatedPosts);
    setPostsBackend(updatedPosts);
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
      <div className="Posts-title">Your feed</div>
      {postElements}
      <button type="button" onClick={() => setPosts(loadMoreData())}>
        Load more
      </button>
    </div>
  );
};

export default PostsContainer;
