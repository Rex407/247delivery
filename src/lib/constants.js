export const STATUS_LABEL = {
  pending: "Pending",
  accepted: "Accepted",
  picked_up: "Picked up",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_COLOR = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
  picked_up: "bg-indigo-100 text-indigo-800",
  on_the_way: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

// The order each status naturally progresses through.
export const STATUS_FLOW = ["pending", "accepted", "picked_up", "on_the_way", "delivered"];

export const ROLE_HOME = {
  customer: "/",
  vendor: "/vendor",
  rider: "/rider",
  admin: "/admin",
};
