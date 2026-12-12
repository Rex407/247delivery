"use client";

import { useState } from "react";

const CITIES = ["Lilongwe", "Blantyre", "Mzuzu"];

export default function Hero({ search, onSearchChange }) {
  const [city, setCity] = useState("Lilongwe");
  const [area, setArea] = useState("");
  const [locationMessage, setLocationMessage] = useState("");

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Location isn't available on this device. Enter your area below.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () =>
        setLocationMessage(
          "Location detected, but automatic delivery-area matching isn't set up yet. Enter your area below."
        ),
      () => setLocationMessage("Location access was unavailable. Enter your area below."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <section className="bg-[#f3f3f3] px-4 pb-7 pt-5 sm:pb-9 sm:pt-7">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto w-full max-w-sm rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:p-5">
          <label htmlFor="delivery-city" className="sr-only">
            Choose your city
          </label>
          <select
            id="delivery-city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            {CITIES.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>

          <label htmlFor="delivery-area" className="sr-only">
            Delivery area
          </label>
          <input
            id="delivery-area"
            value={area}
            onChange={(event) => setArea(event.target.value)}
            placeholder="Delivery area (e.g. Area 25)"
            className="mt-2 min-h-11 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-500 focus:border-brand focus:ring-2 focus:ring-brand/20"
          />

          <button
            type="button"
            onClick={useCurrentLocation}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-brand transition hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current">
              <path d="M10 1.75a6.25 6.25 0 0 0-6.25 6.24c0 4.52 5.37 9.64 5.6 9.86a.94.94 0 0 0 1.3 0c.23-.22 5.6-5.34 5.6-9.86A6.25 6.25 0 0 0 10 1.75Zm0 8.5a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5Z" />
            </svg>
            Use my current location
          </button>
          {locationMessage && (
            <p role="status" className="text-center text-xs text-neutral-600">
              {locationMessage}
            </p>
          )}

          <div className="mt-2 flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2">
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm text-brand">
              🔎
            </span>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search products or businesses"
              aria-label="Search products or businesses"
              className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
