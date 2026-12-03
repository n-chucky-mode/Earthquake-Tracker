
"use strict";

// ---------------------------------------------------------
// EARTHQUAKE DATA
// Retrieves real earthquake information from the USGS.
// ---------------------------------------------------------

// USGS earthquake data feed base URL.
const earthquakeURL =
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/";

// Get the time range dropdown from the page.
const timeFilter = document.querySelector("#time");

//stores earthquake data for magnitude and time filtering
//empty array that will hold eartquake information
let earthquakeData = [];

// Set the initial number of earthquake cards.
let displayLimit = 10;

// Number of additional cards to display per click.
const cardsPerClick = 10;

// Get the Load More button from the page.
const loadMoreButton = document.querySelector("#load-more");

// ---------------------------------------------------------
// EARTHQUAKE FILTER
// Filters the earthquake cards by magnitude.
// ---------------------------------------------------------

// Get the magnitude dropdown from the page.
const magnitudeFilter = document.querySelector("#magnitude");

// Get the container where earthquake cards will appear.
const earthquakeContainer = document.querySelector("#earthquake-list");

// Get the earthquake counter from the page.
const earthquakeCount = document.querySelector("#earthquake-count");


// Listen for a change in the magnitude dropdown.
magnitudeFilter.addEventListener("change", function () {

    // Reset the earthquake card limit.
    displayLimit = 10;

    filterEarthquakes();
});

// Listen for a change in the time range dropdown.
timeFilter.addEventListener("change", function () {

    // Reset the earthquake card limit.
    displayLimit = 10;

    getEarthquakes();
});

// Listen for a click on the Load More button.
loadMoreButton.addEventListener("click", function () {

    // Increase the number of displayed earthquake cards.
    displayLimit += cardsPerClick;

    // Display the additional earthquake cards.
    filterEarthquakes();
});
//****************************************************************************** */

/// Filter earthquakes using the selected magnitude.
function filterEarthquakes() {

    // Get the selected magnitude value.
    const selectedMagnitude = magnitudeFilter.value;

    // Filter the stored earthquake data.
    const filteredEarthquakes = earthquakeData.filter(function (earthquake) {

        // Get the earthquake magnitude.
        const magnitude = earthquake.properties.mag;

        // Show all earthquakes if "all" is selected.
        if (selectedMagnitude === "all") {
            return true;
        }

        // Return earthquakes that meet the selected magnitude.
        return magnitude >= Number(selectedMagnitude);
    });

    // Update the earthquake cards.
    displayEarthquakes(filteredEarthquakes);

    // Update the interactive map markers.
    displayEarthquakeMarkers(filteredEarthquakes);
}

// ---------------------------------------------------------
// FETCH EARTHQUAKE DATA
// ********* Connects to the USGS using the Fetch API.***************
// ---------------------------------------------------------

async function getEarthquakes() {

    // Make sure the earthquake container exists.
    if (!earthquakeContainer) {
        console.error("Earthquake card container not found.");
        return;
    }

    try {

        //this should allow the user to request dif earthquake data
        //depending on the user's selection

        //Get the selected eartquake  time range
        const selectedTime = timeFilter.value;

        //build the usgs url using the selected time range
        const selectedUrl = 
        earthquakeURL + "all_" + selectedTime + ".geojson";

        //request eartquake info from usgs
        const response = await fetch(selectedUrl);

        // Check whether the request was successful.
        if (!response.ok) {
            throw new Error("Unable to retrieve earthquake data.");
        }

        // Convert the response into JavaScript data.
        const data = await response.json();

        // store earthquakes data for filtering
        earthquakeData = data.features;

        //apply the selected magnitude filter to the retrieved data.
        filterEarthquakes();

    } catch (error) {

        // Display an error if the data cannot be retrieved.
        console.error("Error loading earthquakes:", error);
    
        // Show a message on the webpage if the request fails.
        earthquakeContainer.textContent =
            "Unable to load earthquake data. Please try again later.";
    }
}

// ---------------------------------------------------------
// DISPLAY EARTHQUAKES
// Creates earthquake cards using real USGS data.
// ---------------------------------------------------------

function displayEarthquakes(earthquakes) {

    // Clear the loading message before displaying earthquakes.
    earthquakeContainer.replaceChildren();

        // Keep only earthquakes with valid magnitudes.
        earthquakes = earthquakes.filter(function (earthquake) {
            return Number.isFinite(earthquake.properties.mag);
        });

        // Count earthquakes with valid magnitudes.
        const totalEarthquakes = earthquakes.length;

        // Calculate how many earthquake cards will be displayed.
        const displayedCount = Math.min(displayLimit, totalEarthquakes);

        // Hide the Load More button when all earthquakes are displayed.
        loadMoreButton.hidden = displayedCount >= totalEarthquakes;
    
        // Display the number of matching earthquakes.
        earthquakeCount.textContent =
            "Showing " + displayedCount + " of " +
            totalEarthquakes + " earthquakes";

    
    // Display earthquakes based on the current display limit.
    earthquakes.slice(0, displayLimit).forEach(function (earthquake){

        // Get the earthquake details.
        const magnitude = earthquake.properties.mag;
        const location = earthquake.properties.place;
        const time = earthquake.properties.time;

        // Skip earthquakes without a valid magnitude.
        if (typeof magnitude !== "number") {
            return;
        }

        // Create a new earthquake card.
        const card = document.createElement("div");
        card.classList.add("earthquake-card");

        // Create the location heading.
        const heading = document.createElement("h3");
        heading.textContent = location || "Unknown location";

        // Create the magnitude paragraph.
        const magnitudeParagraph = document.createElement("p");
        magnitudeParagraph.textContent =
            "Magnitude: " + magnitude.toFixed(1);

        // Create the date paragraph.
        const dateParagraph = document.createElement("p");
        dateParagraph.textContent =
            "Date: " + new Date(time).toLocaleString();

        // Add the information to the card.
        card.appendChild(heading);
        card.appendChild(magnitudeParagraph);
        card.appendChild(dateParagraph);

        // Add the card to the webpage.
        earthquakeContainer.appendChild(card);
    });

    
}

// ---------------------------------------------------------
// START APPLICATION
// Load earthquake data when the page opens.
// ---------------------------------------------------------

getEarthquakes();


 // ---------------------------------------------------------
 // INTERACTIVE EARTHQUAKE MAP
 // Creates a world map using the Leaflet library.
 // ---------------------------------------------------------

 // Create the map inside the earthquake-map HTML container.
 // The coordinates [20, 0] center the map on a world view.
 // The number 2 sets the starting zoom level.
 // L.map() creates the interactive map.


//-- setView([20, 0], 2) determines its initial position and zoom.
//-- L.tileLayer() adds the geographic map imagery.
//-- .addTo(earthquakeMap) displays that imagery on map.
const earthquakeMap = L.map("earthquake-map").setView([20, 0], 2);

//creates a layer group to manage earthquake markers
//layer group is essentially a container that holds all 
//my earthquake markers so i can manage them together. 
const earthquakeMarkers = L.layerGroup().addTo(earthquakeMap);

 // Add OpenStreetMap tiles to display the world map.
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
     attribution: '&copy; OpenStreetMap contributors',
     maxZoom: 18
 }).addTo(earthquakeMap);

 //now attempting to connect earthquake data from usgs to the leaflet map so 
 //visitors cam see where the earthquake occurred. 

 // ---------------------------------------------------------
 // EARTHQUAKE MAP MARKERS
 // Should display real earthquake locations on the Leaflet map.
 // ---------------------------------------------------------

 function displayEarthquakeMarkers(earthquakes) {
    
    //clear previous markers before displaying earthquakes
    earthquakeMarkers.clearLayers();

    //loop through each earthquake from the usgs data.
    earthquakes.forEach(function(earthquake){
    

        // Get the earthquake magnitude and location.
        const magnitude = earthquake.properties.mag;
        const location = earthquake.properties.place;

        // USGS provides coordinates as:
        // [longitude, latitude, depth]
        const coordinates = earthquake.geometry.coordinates;

        // Get the latitude and longitude for Leaflet.
        const latitude = coordinates[1];
        const longitude = coordinates[0];

        // Skip earthquakes without valid coordinates.
        if (!Number.isFinite(latitude) ||
            !Number.isFinite(longitude)) {
            return;
        }

        // Create a circular marker at the earthquake location.
        const marker = L.circleMarker([latitude, longitude], {
            radius: 6,
            color: "#486B55",
            fillColor: "#486B55",
            fillOpacity: 0.7
        });

        // Create a popup containing earthquake details.
        const popup = document.createElement("div");

        const heading = document.createElement("strong");
        heading.textContent = location || "Unknown location";

        const details = document.createElement("p");
        details.textContent =
            "Magnitude: " +
            (typeof magnitude === "number"
                ? magnitude.toFixed(1)
                : "Unknown");

        popup.appendChild(heading);
        popup.appendChild(details);

        // Attach the popup and marker to the map.
        marker.bindPopup(popup);
        //add the marker to the earthquake layer group
        marker.addTo(earthquakeMarkers);
    });
}

