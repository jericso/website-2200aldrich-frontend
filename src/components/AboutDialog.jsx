import { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import clipsService from '../services/clips';
import { CAMERA } from '../constants';

// Mounted only while the dialog is open, so the details load when it opens.
const AboutText = () => {
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    clipsService
      .getAvailability(CAMERA, controller.signal)
      .then(setAvailability)
      .catch(() => {}); // the text below reads fine without the numbers
    return () => controller.abort();
  }, []);

  const period = availability
    ? `the previous ${availability.maxAgeHours} hours`
    : 'recent days';
  const clip = availability
    ? `${availability.clipSeconds / 60}-minute clip`
    : 'clip';

  return (
    <>
      <p>
        Our camera captures the West 22nd Street and South Aldrich Avenue
        intersection in Minneapolis, Minnesota. The camera is active from
        morning until night, 7 days a week. Recorded video is available from{' '}
        {period}.
      </p>
      <p>
        To watch a {clip} of recorded video, click the <i>Request video</i>{' '}
        button.
      </p>
    </>
  );
};

const AboutDialog = ({ showAbout, onClose }) => {
  return (
    <Modal show={showAbout} onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          <h3>2200 Aldrich Avenue South</h3>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="reading-text">
        <AboutText />
      </Modal.Body>
      <Modal.Footer>
        <Button variant="dark" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AboutDialog;
