import React from "react";

type LikeProps = {
  count: number;
  onLike: () => void;
};

const Likes: React.FC<LikeProps> = (props) => {
  return (
    <button
      className="Likes"
      type="button"
      aria-label={`Like, ${props.count} likes`}
      onClick={props.onLike}
    >
      &#128157; {props.count}
    </button>
  );
};

export default Likes;
