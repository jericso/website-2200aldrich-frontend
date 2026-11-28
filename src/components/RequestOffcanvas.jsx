import Offcanvas from 'react-bootstrap/Offcanvas';
import ClipPlayer from './ClipPlayer';

// The player unmounts when the panel closes, so it starts fresh each time.
const RequestOffcanvas = ({ showRequest, onClose }) => (
  <Offcanvas
    show={showRequest}
    onHide={onClose}
    placement="end"
    backdrop="static"
    className="_2200aldrich-offcanvas"
  >
    <Offcanvas.Header closeButton>
      <Offcanvas.Title>Request video</Offcanvas.Title>
    </Offcanvas.Header>
    <Offcanvas.Body>
      <ClipPlayer />
    </Offcanvas.Body>
    <footer className="offcanvas-footnote reading-text text-muted">
      When you watch a video, we save your IP address and the video you
      requested.
    </footer>
  </Offcanvas>
);

export default RequestOffcanvas;
