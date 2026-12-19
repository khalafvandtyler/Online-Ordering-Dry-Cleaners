import { COUNTRIES_DATA } from "@/resources/countriesData";

function formatAddress(address, t) {
    if (!address) return '';

    const country = COUNTRIES_DATA[address.country];

    const stateCodeDisplayName = t(
        country?.states?.find(
            (state) =>
                state.name === address.state ||
                state.code === address.state
        )?.codeDisplayName
    );

    const countryDisplayName = t(country?.displayName);

    const addressParts = [
        address?.streetAddress,
        address?.unit,
        address?.city,
    ].filter(Boolean);

    // State and postal code use a country-specific separator.
    const stateAndPostalCode = [
        stateCodeDisplayName,
        address?.postalCode,
    ].filter(Boolean).join(country?.commaBetweenStateAndPostalCode ? ', ' : ' ');

    if (stateAndPostalCode) {
        addressParts.push(stateAndPostalCode);
    }

    if (countryDisplayName) {
        addressParts.push(countryDisplayName);
    }

    return addressParts.join(', ');
}

export default { formatAddress };
