import { useEffect, useRef, useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import clipsService from '../services/clips';
import { CAMERA } from '../constants';

const MINUTE_MS = 60 * 1000;

// Seeking makes new requests for the clip, so don't offer times that would
// leave the server's window while the clip is being watched.
const EXPIRY_MARGIN_MS = 15 * MINUTE_MS;

// Format a Date as the local "YYYY-MM-DDTHH:mm" string a datetime-local input expects.
const toLocalInputValue = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
};

// The bounds are rounded inward to the whole minutes the picker works in.
const getWindow = ({ maxAgeHours, clipSeconds, recordings }) => {
  const now = Date.now();
  const earliestMs = Math.max(
    now - maxAgeHours * 60 * MINUTE_MS + EXPIRY_MARGIN_MS,
    recordings.length > 0 ? Date.parse(recordings[0].start) : 0
  );
  const latestMs = now - clipSeconds * 1000;
  return {
    earliest: new Date(Math.ceil(earliestMs / MINUTE_MS) * MINUTE_MS),
    latest: new Date(Math.floor(latestMs / MINUTE_MS) * MINUTE_MS),
  };
};

const formatRange = ({ start, duration }) => {
  const from = new Date(start);
  const to = new Date(from.getTime() + duration * 1000);
  return `${from.toLocaleString()} - ${to.toLocaleString()}`;
};

const ClipPlayer = () => {
  const [availability, setAvailability] = useState(null);
  const [startTime, setStartTime] = useState('');
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const prepareRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    clipsService
      .getAvailability(CAMERA, controller.signal)
      .then(setAvailability)
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Recorded video is unavailable right now.');
        }
      });
    return () => {
      controller.abort();
      prepareRef.current?.abort();
    };
  }, []);

  const bounds = availability && getWindow(availability);
  const recordings = availability?.recordings ?? [];
  const noFootage = availability !== null && recordings.length === 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSrc(null);

    const start = new Date(startTime);
    if (Number.isNaN(start.getTime())) {
      setError('Please choose a start date and time.');
      return;
    }
    if (start < bounds.earliest || start > bounds.latest) {
      setError(
        `The start time must be between ${bounds.earliest.toLocaleString()} and ${bounds.latest.toLocaleString()}.`
      );
      return;
    }

    const url = clipsService.getUrl(CAMERA, start);
    const controller = new AbortController();
    prepareRef.current = controller;
    setLoading(true);
    try {
      await clipsService.prepare(url, controller.signal);
      setSrc(url);
    } catch (err) {
      if (controller.signal.aborted) return; // panel was closed meanwhile
      setError(err.response?.data?.error || 'Unable to load video.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {availability && (
        <p className="reading-text">
          Watch a {availability.clipSeconds / 60}-minute clip of camera footage
          from within the previous {availability.maxAgeHours} hours.
        </p>
      )}

      {error && (
        <Alert
          variant="danger"
          className="reading-text"
          onClose={() => setError(null)}
          dismissible
        >
          {error}
        </Alert>
      )}

      <Form noValidate onSubmit={handleSubmit}>
        <Form.Group className="mb-3 reading-text" controlId="clipPlayerStartTime">
          <Form.Label>Start date and time</Form.Label>
          <Form.Control
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            min={bounds ? toLocalInputValue(bounds.earliest) : undefined}
            max={bounds ? toLocalInputValue(bounds.latest) : undefined}
            disabled={!bounds || noFootage}
            required
          />
          {noFootage && <Form.Text muted>No recorded video yet.</Form.Text>}
          {recordings.length > 0 && (
            <Form.Text muted as="details">
              <summary>Available footage (your local time)</summary>
              <ul className="mb-0">
                {recordings.map((recording) => (
                  <li key={recording.start}>{formatRange(recording)}</li>
                ))}
              </ul>
            </Form.Text>
          )}
        </Form.Group>

        <Button
          variant="dark"
          type="submit"
          disabled={!bounds || noFootage || loading}
        >
          {loading ? (
            <>
              <Spinner as="span" animation="border" size="sm" className="me-2" />
              Loading…
            </>
          ) : (
            'Watch video'
          )}
        </Button>
      </Form>

      {src && (
        <video
          className="clip-video mt-3"
          src={src}
          controls
          autoPlay
          muted
          playsInline
          onError={() => setError('Unable to play video.')}
        />
      )}
    </>
  );
};

export default ClipPlayer;
