
import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await API.get("/admin");
        setUsers(response.data.users || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to fetch customers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();

    return (
      user.fullName?.toLowerCase().includes(query) ||
      user.username?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm text-orange-500 text-left">Store management</p>
        <h1 className="mt-1 text-2xl font-bold text-left">Customers</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-left">
          View customers registered on Preetify.
        </p>
      </div>

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {users.length} registered customers
        </p>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, username or email..."
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400 sm:max-w-sm dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm dark:bg-gray-900">
          Loading customers...
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm dark:bg-gray-900">
          {search ? "No matching customers found." : "No customers registered yet."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-gray-500 dark:border-gray-800 dark:bg-gray-800/60">
              <tr>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Username</th>
                <th className="px-5 py-4 font-medium">Email</th>
                <th className="px-5 py-4 font-medium">Phone</th>
                <th className="px-5 py-4 font-medium">Role</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                >
                  <td className="px-5 py-4 font-medium">
                    {user.fullName || "—"}
                  </td>
                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {user.username || "—"}
                  </td>
                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {user.email || "—"}
                  </td>
                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {user.phone || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      user.role === "admin"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    }`}>
                      {user.role || "user"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
