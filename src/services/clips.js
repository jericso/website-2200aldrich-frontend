import axios from 'axios';

const baseUrl = '/api/clips';

const getAvailability = (camera, signal) => {
  const request = axios.get(`${baseUrl}/availability`, {
    params: { camera },
    signal,
  });
  return request.then((response) => response.data);
};

const getUrl = (camera, start) =>
  `${baseUrl}?${new URLSearchParams({ camera, start: start.toISOString() })}`;

// Has the server prepare the clip, without downloading it. A <video> doesn't
// expose the server's error message, so this is also how errors are reported.
const prepare = (url, signal) =>
  axios.get(url, { headers: { Range: 'bytes=0-0' }, signal });

export default { getAvailability, getUrl, prepare };
