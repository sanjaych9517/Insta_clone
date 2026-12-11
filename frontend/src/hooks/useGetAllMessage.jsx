import { setMessages } from "@/redux/chatSlice";
import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

const useGetAllMessage = () => {
  const dispatch = useDispatch();
  const { selectedUser } = useSelector((store) => store.auth);

  useEffect(() => {
    const userId = selectedUser?._id;
    if (!userId) return;

    let ignore = false;

    const fetchAllMessage = async () => {
      try {
  import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
        const res = await axios.get(`${API_URL}/api/v1/message/all/${userId}`, {
          withCredentials: true,
        });
        if (!ignore && res.data?.success) {
          dispatch(
            setMessages({
              userId,
              messages: Array.isArray(res.data.messages)
                ? res.data.messages
                : [],
            }),
          );
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchAllMessage();

    return () => {
      ignore = true;
    };
  }, [selectedUser?._id, dispatch]);
};

export default useGetAllMessage;
