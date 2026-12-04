
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideAlert } from "./store/Alert";
import { FaCheckCircle } from "react-icons/fa";
import { MdError } from "react-icons/md";

function AlertCard() {
  const { message, show, type } = useSelector(
    (state) => state.alert.alertCard
  );

  const dispatch = useDispatch();
  const isSuccess = type === "success";

  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        dispatch(hideAlert());
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [show, message, dispatch]);

  if (!show) return null;

  return (
    <div className="fixed top-6 left-1/2 z-[100] w-[calc(100%-2rem)] max-w-xs -translate-x-1/2">
      <div
        role={isSuccess ? "status" : "alert"}
        className={`flex items-center gap-3 rounded-xl border px-4 py-4 shadow-xl ${
          isSuccess
            ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950"
            : "border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950"
        }`}
      >
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-300"
              : "bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-300"
          }`}
        >
          {isSuccess ? (
            <FaCheckCircle size={19} />
          ) : (
            <MdError size={21} />
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p
            className={`mb-1 text-sm font-semibold ${
              isSuccess
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-rose-700 dark:text-rose-300"
            }`}
          >
            {isSuccess ? "Successfully" : "Something went wrong!"}
          </p>

          <p className="break-words text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AlertCard;

