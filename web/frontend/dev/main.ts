import {createApp} from "vue";
import "../../templates/base.css";
import Queue from "../src/Queue.vue";

// Reads the data that bors embeds into the server-rendered queue page.
async function fetchLiveData(repo: string): Promise<Data> {
  const path = `/queue/${encodeURIComponent(repo)}`;
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(
      `${path} returned ${response.status} ${response.statusText}`,
    );
  }
  const html = new DOMParser().parseFromString(
    await response.text(),
    "text/html",
  );
  const json = html.getElementById("queue-data")?.textContent;
  if (!json) {
    throw new Error(`${path} contains no #queue-data element`);
  }
  return JSON.parse(json);
}

const repo = new URLSearchParams(location.search).get("repo") ?? "rust";
const container = document.getElementById("queue-app")!;
try {
  createApp(Queue, {data: await fetchLiveData(repo)}).mount(container);
} catch (error) {
  container.textContent = `Failed to load the queue data: ${error}`;
  throw error;
}
