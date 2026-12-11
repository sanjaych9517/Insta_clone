import Login from "./components/Login";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Signup from "./components/Signup";
import MainLayout from "./components/MainLayout";
import Home from "./components/Home";
import Profile from "./components/Profile";
import EditProfile from "./components/EditProfile";
import ChatPage from "./components/ChatPage";
import { io } from "socket.io-client";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setSocket } from "./redux/socketSlice";
import { setOnlineUsers, addIncomingMessage } from "./redux/chatSlice";
import { setLikeNotification } from "./redux/rtnSlice";

const browserRouter = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/profile/:id",
        element: <Profile />,
      },
      {
        path: "/account/edit",
        element: <EditProfile />,
      },
      {
        path: "/chat",
        element: <ChatPage />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
]);

function App() {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
    }
  }, []);

  useEffect(() => {
    if (user?._id) {
      const backendUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

      const socketio = io(backendUrl, {
        query: {
          userId: user._id,
        },
        withCredentials: true,
        transports: ["websocket", "polling"],
      });

      dispatch(setSocket(socketio));

      socketio.on("getOnlineUsers", (onlineUsers) => {
        dispatch(setOnlineUsers(onlineUsers));
      });

      socketio.on("newMessage", (newMessage) => {
        dispatch(addIncomingMessage(newMessage));
      });

      socketio.on("notification", (notification) => {
        dispatch(setLikeNotification(notification));
      });

      return () => {
        socketio.off("getOnlineUsers");
        socketio.off("newMessage");
        socketio.off("notification");
        socketio.close();
        dispatch(setSocket(null));
      };
    } else {
      dispatch(setOnlineUsers([]));
      dispatch(setSocket(null));
    }
  }, [user?._id, dispatch]);

  return <RouterProvider router={browserRouter} />;
}

export default App;
