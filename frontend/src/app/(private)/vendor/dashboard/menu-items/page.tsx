"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import MenuItemDetails from "@/components/dashboard/vendor/MenuItemDetails";
import MenuItemForm from "@/components/dashboard/vendor/MenuItemForm";
import Modal from "@/components/dashboard/vendor/Modal";
import StatusBadge from "@/components/dashboard/vendor/StatusBadge";
import {
  FREE_PLAN_LIMIT,
  getStatus,
  isActive,
  isPremium,
  vendorApi,
  type MenuItem,
  type MenuItemInput,
} from "@/lib/vendor-api";
import {
  btnCancel,
  btnPrimary,
  btnSecondary,
  card,
  errorBox,
  heading,
  muted,
  price,
  successBox,
} from "@/components/dashboard/vendor/styles";

type ModalState = { type: "view" | "edit" | "delete"; item: MenuItem } | null;

export default function MyMenuItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [plan, setPlan] = useState("free");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modal, setModal] = useState<ModalState>(null);

  const loadData = useCallback(
    () =>
      Promise.all([vendorApi.getMenuItems(), vendorApi.getOverview()])
        .then(([menu, overview]) => {
          setItems(menu.filter((item) => !item.isDeleted));
          setPlan(overview.subscriptionPlan);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const closeModal = useCallback(() => setModal(null), []);

  const limitReached =
    !isPremium(plan) && items.filter(isActive).length >= FREE_PLAN_LIMIT;

  const runAction = async (
    id: string,
    action: () => Promise<unknown>,
    message: string,
  ) => {
    setError("");
    setSuccess("");
    setBusyId(id);
    try {
      await action();
      await loadData();
      setSuccess(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyId("");
    }
  };

  const toggleAvailability = (item: MenuItem) =>
    runAction(
      item._id,
      () =>
        vendorApi.updateMenuItem(item._id, { isAvailable: !item.isAvailable }),
      "Availability updated",
    );

  const handleDelete = (item: MenuItem) => {
    closeModal();
    runAction(
      item._id,
      () => vendorApi.deleteMenuItem(item._id),
      "Item deleted",
    );
  };

  const handleUpdate = async (item: MenuItem, values: MenuItemInput) => {
    // limit পূর্ণ থাকলে inactive item কে available করা যাবে না
    if (
      limitReached &&
      !isActive(item) &&
      values.isAvailable &&
      getStatus(item) !== "rejected"
    ) {
      throw new Error(
        `Free plan এ সর্বোচ্চ ${FREE_PLAN_LIMIT}টি active item রাখা যায়`,
      );
    }
    await vendorApi.updateMenuItem(item._id, values);
    await loadData();
    closeModal();
    setSuccess("Item updated");
  };

  if (loading) return <p className={muted}>Loading menu items...</p>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={`text-2xl font-bold ${heading}`}>My Menu Items</h1>
        <Link href="/vendor/menu/add" className={btnPrimary}>
          + Add Item
        </Link>
      </div>

      {error && <p className={errorBox}>{error}</p>}
      {success && <p className={successBox}>{success}</p>}

      {items.length === 0 ? (
        <p className={`${card} p-8 text-center ${muted}`}>
          কোনো menu item নেই।
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const busy = busyId === item._id;
            const blocked =
              !item.isAvailable &&
              limitReached &&
              getStatus(item) !== "rejected";

            return (
              <article
                key={item._id}
                className={`${card} flex flex-col overflow-hidden`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-40 w-full object-cover"
                />
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className={`font-semibold ${heading}`}>{item.name}</h2>
                    <StatusBadge status={getStatus(item)} />
                  </div>
                  <p className={`text-sm ${muted}`}>{item.categoryName}</p>
                  <p className={`font-bold ${price}`}>৳{item.basePrice}</p>

                  <label className={`flex items-center gap-2 text-sm ${muted}`}>
                    <input
                      type="checkbox"
                      className="accent-[#E63946]"
                      checked={item.isAvailable}
                      disabled={busy || blocked}
                      onChange={() => toggleAvailability(item)}
                    />
                    {item.isAvailable ? "Available" : "Unavailable"}
                    {blocked && " (limit পূর্ণ)"}
                  </label>

                  <div className="mt-auto grid grid-cols-3 gap-2 pt-2">
                    <button
                      className={btnCancel}
                      onClick={() => setModal({ type: "view", item })}
                    >
                      View
                    </button>
                    <button
                      className={btnSecondary}
                      onClick={() => setModal({ type: "edit", item })}
                    >
                      Edit
                    </button>
                    <button
                      className={btnPrimary}
                      disabled={busy}
                      onClick={() => setModal({ type: "delete", item })}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modal?.type === "view" && (
        <Modal title={modal.item.name} onClose={closeModal}>
          <MenuItemDetails item={modal.item} />
        </Modal>
      )}

      {modal?.type === "edit" && (
        <Modal title="Edit Menu Item" onClose={closeModal}>
          <MenuItemForm
            item={modal.item}
            submitLabel="Update Item"
            onSubmit={(values) => handleUpdate(modal.item, values)}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal?.type === "delete" && (
        <Modal title="Delete Item?" onClose={closeModal}>
          <p className={`mb-4 ${muted}`}>
            &quot;{modal.item.name}&quot; ডিলিট করতে চান?
          </p>
          <div className="flex justify-end gap-2">
            <button className={btnCancel} onClick={closeModal}>
              Cancel
            </button>
            <button
              className={btnPrimary}
              onClick={() => handleDelete(modal.item)}
            >
              Yes, Delete
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
