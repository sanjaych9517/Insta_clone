import { useEffect } from "react";
import { useSelector } from "react-redux";

const useGetRTM = () => {
  const socket = useSelector((store) => store.socketio?.socket);

  useEffect(() => {
    if (!socket) return;
    // Live incoming messages are dispatched via addIncomingMessage in App.jsx
  }, [socket]);
};

export default useGetRTM;
