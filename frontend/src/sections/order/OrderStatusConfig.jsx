import { FaHouseChimney } from "react-icons/fa6";
import { GiShop } from "react-icons/gi";
import { BsTruck } from "react-icons/bs";
import { AiOutlineFileDone } from "react-icons/ai";

export const ORDER_STATUS_STEP_CONFIG = {
  CREATED: {
    label: {
      customer: 
        "dccove.order.section.order.status.customer.created",
      store: 
        "dccove.order.section.order.status.store.created",
    },
    icon: <FaHouseChimney />,
    statuses: {
      CREATED: {
        customer:
          "dccove.order.section.order.sub.status.customer.created",
        store:
          "dccove.order.section.order.sub.status.store.created",
      },
      PICKUP_FROM_CUSTOMER_REQUESTED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_requested",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_requested",
      },
      PICKUP_FROM_CUSTOMER_SCHEDULED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_scheduled",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_scheduled",
      },
      PICKUP_FROM_CUSTOMER_FAILED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_failed",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_failed",
      },
      PICKUP_FROM_CUSTOMER_CREATED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_created",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_created",
      },
      PICKUP_FROM_CUSTOMER_ON_THE_WAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_on_the_way",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_on_the_way",
      },
      PICKUP_FROM_CUSTOMER_ONE_MINUTE_AWAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_one_minute_away",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_one_minute_away",
      },
      PICKUP_CANCELED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_canceled",
        store:
          "dccove.order.section.order.sub.status.store.pickup_canceled",
      },
      PICKUP_RETURNED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_returned",
        store:
          "dccove.order.section.order.sub.status.store.pickup_returned",
      },
      CANCELLED_BY_STORE: {
        customer:
          "dccove.order.section.order.sub.status.customer.cancelled_by_store",
        store:
          "dccove.order.section.order.sub.status.store.cancelled_by_store",
      },
    },
  },

  PICKUP_FROM_CUSTOMER_COMPLETED: {
    label: {
      customer:
        "dccove.order.section.order.status.customer.pickup_from_customer_completed",
      store:
        "dccove.order.section.order.status.store.pickup_from_customer_completed",
    },
    icon: <BsTruck />,
    statuses: {
      PICKUP_FROM_CUSTOMER_COMPLETED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_customer_completed",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_customer_completed",
      },
      DELIVERY_TO_STORE_ON_THE_WAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_store_on_the_way",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_store_on_the_way",
      },
      DELIVERY_TO_STORE_ONE_MINUTE_AWAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_store_one_minute_away",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_store_one_minute_away",
      },
    },
  },

  DELIVERY_TO_STORE_COMPLETED: {
    label: {
      customer:
        "dccove.order.section.order.status.customer.delivery_to_store_completed",
      store:
        "dccove.order.section.order.status.store.delivery_to_store_completed",
    },
    icon: <GiShop />,
    statuses: {
      DELIVERY_TO_STORE_COMPLETED: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_store_completed",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_store_completed",
      },
    },
  },

  COMPLETED_IN_STORE: {
    label: {
      customer:
        "dccove.order.section.order.status.customer.completed_in_store",
      store:
        "dccove.order.section.order.status.store.completed_in_store",
    },
    icon: <AiOutlineFileDone />,
    statuses: {
      COMPLETED_IN_STORE: {
        customer:
          "dccove.order.section.order.sub.status.customer.completed_in_store",
        store:
          "dccove.order.section.order.sub.status.store.completed_in_store",
      },
      PICKUP_FROM_STORE_REQUESTED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_requested",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_requested",
      },
      PICKUP_FROM_STORE_SCHEDULED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_scheduled",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_scheduled",
      },
      PICKUP_FROM_STORE_FAILED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_failed",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_failed",
      },
      PICKUP_FROM_STORE_CREATED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_created",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_created",
      },
      PICKUP_FROM_STORE_ON_THE_WAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_on_the_way",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_on_the_way",
      },
      PICKUP_FROM_STORE_ONE_MINUTE_AWAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_one_minute_away",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_one_minute_away",
      },
      DELIVERY_CANCELED: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_canceled",
        store:
          "dccove.order.section.order.sub.status.store.delivery_canceled",
      },
      DELIVERY_RETURNED: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_returned",
        store:
          "dccove.order.section.order.sub.status.store.delivery_returned",
      },
    },
  },

  PICKUP_FROM_STORE_COMPLETED: {
    label: {
      customer:
        "dccove.order.section.order.status.customer.pickup_from_store_completed",
      store:
        "dccove.order.section.order.status.store.pickup_from_store_completed",
    },
    icon: <BsTruck />,
    statuses: {
      PICKUP_FROM_STORE_COMPLETED: {
        customer:
          "dccove.order.section.order.sub.status.customer.pickup_from_store_completed",
        store:
          "dccove.order.section.order.sub.status.store.pickup_from_store_completed",
      },
      DELIVERY_TO_CUSTOMER_ON_THE_WAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_customer_on_the_way",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_customer_on_the_way",
      },
      DELIVERY_TO_CUSTOMER_ONE_MINUTE_AWAY: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_customer_one_minute_away",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_customer_one_minute_away",
      },
    },
  },

  DELIVERY_TO_CUSTOMER_COMPLETED: {
    label: {
      customer:
        "dccove.order.section.order.status.customer.delivery_to_customer_completed",
      store:
        "dccove.order.section.order.status.store.delivery_to_customer_completed",
    },
    icon: <FaHouseChimney />,
    statuses: {
      DELIVERY_TO_CUSTOMER_COMPLETED: {
        customer:
          "dccove.order.section.order.sub.status.customer.delivery_to_customer_completed",
        store:
          "dccove.order.section.order.sub.status.store.delivery_to_customer_completed",
      },
    },
  },
};

export const ORDER_STATUS_FILTER_CONFIG = {
  CREATED: {
    label: "dccove.order.section.order.status.store.created",
    statuses: [
      "CREATED",
      "PICKUP_FROM_CUSTOMER_REQUESTED",
      "PICKUP_FROM_CUSTOMER_SCHEDULED",
      "PICKUP_FROM_CUSTOMER_CREATED",
      "PICKUP_FROM_CUSTOMER_ON_THE_WAY",
      "PICKUP_FROM_CUSTOMER_ONE_MINUTE_AWAY",
    ],
  },

  PICKUP_FROM_CUSTOMER_COMPLETED: {
    label: "dccove.order.section.order.status.store.pickup_from_customer_completed",
    statuses: [
      "PICKUP_FROM_CUSTOMER_COMPLETED",
      "DELIVERY_TO_STORE_ON_THE_WAY",
      "DELIVERY_TO_STORE_ONE_MINUTE_AWAY",
    ],
  },

  DELIVERY_TO_STORE_COMPLETED: {
    label: "dccove.order.section.order.status.store.delivery_to_store_completed",
    statuses: [
      "DELIVERY_TO_STORE_COMPLETED",
    ],
  },

  COMPLETED_IN_STORE: {
    label: "dccove.order.section.order.status.store.completed_in_store",
    statuses: [
      "COMPLETED_IN_STORE",
      "PICKUP_FROM_STORE_REQUESTED",
      "PICKUP_FROM_STORE_SCHEDULED",
      "PICKUP_FROM_STORE_CREATED",
      "PICKUP_FROM_STORE_ON_THE_WAY",
      "PICKUP_FROM_STORE_ONE_MINUTE_AWAY",
    ],
  },

  PICKUP_FROM_STORE_COMPLETED: {
    label: "dccove.order.section.order.status.store.pickup_from_store_completed",
    statuses: [
      "PICKUP_FROM_STORE_COMPLETED",
      "DELIVERY_TO_CUSTOMER_ON_THE_WAY",
      "DELIVERY_TO_CUSTOMER_ONE_MINUTE_AWAY",
    ],
  },

  DELIVERY_TO_CUSTOMER_COMPLETED: {
    label: "dccove.order.section.order.status.store.delivery_to_customer_completed",
    statuses: [
      "DELIVERY_TO_CUSTOMER_COMPLETED",
    ],
  },

  CANCELED: {
    label: "dccove.order.section.order.status.store.canceled",
    statuses: [
      "PICKUP_FROM_CUSTOMER_FAILED",
      "PICKUP_CANCELED",
      "PICKUP_RETURNED",
      "CANCELLED_BY_STORE"
    ],
  },

  DELIVERY_CANCELED: {
    label: "dccove.order.section.order.status.store.delivery.canceled",
    statuses: [
      "PICKUP_FROM_STORE_FAILED",
      "DELIVERY_CANCELED",
      "DELIVERY_RETURNED",
    ],
  },
};

export const ORDER_STATUS_MAP = new Map();

Object.entries(ORDER_STATUS_STEP_CONFIG).forEach(([stepKey, step]) => {
  Object.entries(step.statuses).forEach(([statusKey, labels]) => {
    ORDER_STATUS_MAP.set(statusKey, {
      stepKey,
      customer: labels.customer,
      store: labels.store,
    });
  });
});