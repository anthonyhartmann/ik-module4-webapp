import React from "react";
import { Post } from "../../types";
import TimeSince from "../TimeSince/TimeSince";
import Likes from "../Likes/Likes";
import "./Post.css";

type PostProps = Post & {
  onLike: () => void;
};

const PostBox: React.FC<PostProps> = (post) => {
  return (
    <article className="Post">
      <div>
        <p>#{post.id}</p>
        From @
        <span style={{ color: "dodgerblue", fontWeight: "bold" }}>
          {post.author}
        </span>
        <TimeSince date={post.when} />
      </div>
      <p>{post.text}</p>
      <Likes count={post.likeCount} onLike={post.onLike} />
    </article>
  );
};

export default PostBox;
