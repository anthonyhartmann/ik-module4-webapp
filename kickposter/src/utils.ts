import { Post, User } from "./types";

const authors = ["ruby", "opal", "onyx", "emerald", "pyrite", "gold", "silver"];
const postsBodies = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Sed velit dignissim sodales ut eu.",
  "Id neque aliquam vestibulum morbi blandit cursus risus at ultrices. Diam sollicitudin tempor id eu. Iaculis at erat pellentesque adipiscing commodo elit at imperdiet dui. Cursus risus at ultrices mi.",
  "Nibh cras pulvinar mattis nunc. Magna sit amet purus gravida quis. Quis risus sed vulputate odio ut enim blandit volutpat.",
  "Purus in massa tempor nec feugiat. Ut tristique et egestas quis ipsum suspendisse. Imperdiet nulla malesuada pellentesque elit eget.",
  "Diam ut venenatis tellus in metus vulputate eu. Viverra tellus in hac habitasse platea. Fermentum et sollicitudin ac orci phasellus egestas tellus rutrum tellus.",
  "Eleifend mi in nulla posuere sollicitudin. Purus in massa tempor nec feugiat. Ut tristique et egestas quis ipsum suspendisse.",
  "Laoreet id donec ultrices tincidunt. A arcu cursus vitae congue mauris rhoncus.",
];

export const getPostsBackend = (): Post[] => {
  const posts = localStorage.getItem("posts");
  return posts
    ? (JSON.parse(posts) as Post[]).map((post) => ({
        ...post,
        when: new Date(post.when),
      }))
    : [];
};

export const setPostsBackend = (posts: Post[]): void => {
  localStorage.setItem("posts", JSON.stringify(posts));
};

export const createPost = (id: number, author: string, text: string): Post => {
  return {
    id,
    author,
    text,
    when: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 2),
    likeCount: Math.floor(Math.random() * 250),
  };
};

const posts: Post[] = authors.map((author, idx) =>
  createPost(idx, author, postsBodies[idx])
);

export const loadInitialData = function () {
  if (!localStorage.getItem("posts")) {
    setPostsBackend(posts);
  }
  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([]));
  }
};

export const getUsersBackend = (): User[] => {
  const users = localStorage.getItem("users");
  return users ? (JSON.parse(users) as User[]) : [];
};

export const setUsersBackend = (users: User[]): void => {
  localStorage.setItem("users", JSON.stringify(users));
};

export const getLoggedInUser = function (): User | undefined {
  return getUsersBackend().find((user) => user.loggedIn);
};

export const loadMoreData = () => {
  const currentPosts = getPostsBackend();
  const firstId = currentPosts.reduce(
    (maxId, post) => Math.max(maxId, post.id),
    -1
  ) + 1;
  const morePosts = Array.from({ length: 3 }, (_, index) =>
    createPost(
      firstId + index,
      authors[Math.floor(Math.random() * authors.length)],
      postsBodies[Math.floor(Math.random() * postsBodies.length)]
    )
  );
  const updatedPosts = [...currentPosts, ...morePosts];
  setPostsBackend(updatedPosts);
  return updatedPosts;
};

export const startWebSocket = (onPostsChanged: (posts: Post[]) => void) => {
  const socket = new WebSocket("wss://socketsbay.com/wss/v2/2/demo/");
  socket.onmessage = (event: MessageEvent) => {
    if (event.data !== "IKPROJ Test!") {
      return;
    }
    const currentPosts = getPostsBackend();
    const nextId =
      currentPosts.reduce((maxId, post) => Math.max(maxId, post.id), -1) + 1;
    const updatedPosts = [
      createPost(nextId, "websocket", event.data),
      ...currentPosts,
    ];
    setPostsBackend(updatedPosts);
    onPostsChanged(updatedPosts);
  };
  socket.onerror = () => console.error("WebSocket connection failed.");
  return () => socket.close();
};
