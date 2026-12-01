
import React, { useState } from "react";
import API from "../api/axios";
import { useDispatch } from "react-redux";
import { setAddresses } from "../store/UserSlice";

function AddressForm({ onClose }) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [pin, setPin] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

  const submitHandle = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const address = {
        name,
        area,
        pin,
        city,
        state,
      };

      const response = await API.post(
        "/users/profile/address",
        address
      );

      dispatch(setAddresses(response.data.addresses));

      alert("Address added successfully!");

      setName("");
      setArea("");
      setPin("");
      setCity("");
      setState("");

      onClose();
    } catch (error) {
      console.error(
        "Address adding failed:",
        error.response?.data?.message || error.message
      );

      alert(
        error.response?.data?.message || "Failed to add address!"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-3/4 rounded-lg border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-800 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-gray-500 dark:focus:border-orange-400 dark:focus:ring-orange-500/10";

  return (
    <div className="flex h-auto w-full flex-col rounded-xl border border-gray-200 bg-main-bg py-5 text-main-text shadow-lg shadow-gray-900/10 dark:border-gray-700">

      {/* Heading */}
      <h2 className="mb-3 text-center text-xl font-semibold text-main-text">
        Add New Address
      </h2>

      <p className="mb-4 text-center text-sm text-gray-500 dark:text-gray-400">
        Enter your delivery address details
      </p>

      {/* Form */}
      <form
        onSubmit={submitHandle}
        className="flex flex-col items-center gap-3 py-2"
      >
        <input
          type="text"
          className={inputClass}
          placeholder="Add your Name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="text"
          className={inputClass}
          placeholder="Add your Area..."
          value={area}
          onChange={(e) => setArea(e.target.value)}
          required
        />

        <input
          type="text"
          className={inputClass}
          placeholder="Add your City..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          required
        />

        <input
          type="text"
          className={inputClass}
          placeholder="Add your State..."
          value={state}
          onChange={(e) => setState(e.target.value)}
          required
        />

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          pattern="[0-9]{6}"
          className={inputClass}
          placeholder="Add your PIN code..."
          value={pin}
          onChange={(e) =>
            setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          required
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-lg bg-orange-500 px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-orange-600 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Saving..." : "Submit"}
        </button>
      </form>
    </div>
  );
}

export default AddressForm;
