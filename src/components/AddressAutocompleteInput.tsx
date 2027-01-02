import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';

interface AddressAutocompleteInputProps {
  id?: string;
  value: string;
  placeholder?: string;
  className?: string;
  onChange: (address: string) => void;
  onPlaceResolved: (result: { address: string; pinCode: string }) => void;
}

const BENGALURU_OPTIONS: Partial<google.maps.places.AutocompleteRequest> = {
  language: 'en',
  region: 'in',
  includedRegionCodes: ['in'],
  locationBias: {
    center: { lat: 13.06, lng: 77.65 },
    radius: 50000,
  },
};

function extractPostalCodeFromComponents(
  components: google.maps.places.AddressComponent[] | undefined
): string {
  if (!components || components.length === 0) return '';
  const postal = components.find((c) => c.types.includes('postal_code'));
  const raw = postal?.longText || postal?.shortText || '';
  const digits = raw.replace(/\D/g, '');
  return digits.length === 6 ? digits : digits.slice(0, 6);
}

function isQuotaError(err: unknown): boolean {
  const text =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('429')
  );
}

function GoogleMapsAddressField({
  id = 'customer_address',
  value,
  placeholder = 'Start typing street, area, or landmark',
  className = '',
  onChange,
  onPlaceResolved,
}: AddressAutocompleteInputProps) {
  const placesLib = useMapsLibrary('places');
  const [focused, setFocused] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [detailError, setDetailError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const requestOptions = useMemo(() => BENGALURU_OPTIONS, []);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(value, searchEnabled && focused, requestOptions);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setFocused(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelectPrediction = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      const prediction = suggestion.placePrediction;
      if (!placesLib || !prediction) return;

      const fallbackText = prediction.text?.text || '';
      setResolving(true);
      setDetailError(null);
      setFocused(false);
      setSearchEnabled(false);
      setActiveIndex(-1);

      try {
        const place = prediction.toPlace();
        await place.fetchFields({
          fields: ['formattedAddress', 'addressComponents'],
        });

        const formatted = (place.formattedAddress || fallbackText).trim();
        const pinCode = extractPostalCodeFromComponents(place.addressComponents);

        onPlaceResolved({
          address: formatted,
          pinCode,
        });
        resetSession();
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Place detail fetch halted:', err);
        // Fall back to prediction text without automatically retrying
        if (fallbackText) {
          onPlaceResolved({ address: fallbackText, pinCode: '' });
        }
        setDetailError('Could not fetch PIN code automatically. Please enter it.');
        resetSession();
      } finally {
        setResolving(false);
      }
    },
    [placesLib, onPlaceResolved, resetSession]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!focused || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setFocused(false);
      setActiveIndex(-1);
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      void handleSelectPrediction(suggestions[activeIndex]);
    }
  };

  const showDropdown = focused && searchEnabled && (suggestions.length > 0 || isLoading || Boolean(error));

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setSearchEnabled(true);
            setFocused(true);
            setDetailError(null);
            setActiveIndex(-1);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={`${className} pr-10`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          {isLoading || resolving ? (
            <Loader2 className="w-4 h-4 animate-spin text-navy-900" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
        </span>
      </div>

      {showDropdown && (
        <ul
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1 max-h-72 overflow-y-auto bg-white border border-slate-300 rounded-lg shadow-lg py-1"
        >
          {isLoading && suggestions.length === 0 && (
            <li className="px-3.5 py-2.5 text-sm text-slate-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching Google Maps addresses...
            </li>
          )}

          {error && (
            <li className="px-3.5 py-2.5 text-sm text-red-700 flex items-center justify-between gap-2">
              <span>Address suggestions unavailable.</span>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  retry();
                }}
                className="text-xs font-semibold text-navy-900 underline"
              >
                Retry
              </button>
            </li>
          )}

          {suggestions.map((suggestion, idx) => {
            const pred = suggestion.placePrediction;
            if (!pred) return null;
            const mainText = pred.mainText?.text || pred.text?.text || '';
            const secondaryText = pred.secondaryText?.text || '';
            const isActive = idx === activeIndex;
            return (
              <li
                key={pred.placeId || pred.text?.text || idx}
                role="option"
                aria-selected={isActive}
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void handleSelectPrediction(suggestion);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-navy-50 text-navy-950'
                      : 'text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{mainText}</div>
                    {secondaryText && (
                      <div className="text-xs text-slate-500 truncate">{secondaryText}</div>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
          {suggestions.length > 0 && (
            <li className="px-3.5 py-1.5 text-[11px] text-slate-400 border-t border-slate-100 text-right">
              Suggestions powered by Google
            </li>
          )}
        </ul>
      )}

      {detailError && (
        <p className="text-xs text-amber-800 mt-1">{detailError}</p>
      )}
    </div>
  );
}

/**
 * Customer address field with Google Maps Places (New) auto-suggestion when
 * VITE_GOOGLE_MAPS_API_KEY is configured, gracefully falling back to plain text input.
 */
export function AddressAutocompleteInput(props: AddressAutocompleteInputProps) {
  const hasMapsKey = Boolean((import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim());
  if (!hasMapsKey) {
    return (
      <input
        id={props.id || 'customer_address'}
        type="text"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder="Street, area, city"
        className={props.className}
      />
    );
  }
  return <GoogleMapsAddressField {...props} />;
}
