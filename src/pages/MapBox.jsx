// src/components/MapBox.jsx
import React from 'react';

const MapBox = () => {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h5 className="card-title mb-3">Our Location</h5>
        <div style={{ height: '200px', borderRadius: '8px', overflow: 'hidden' }}>
          <iframe
            title="Google Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.0867467689716!2d-122.41941508468162!3d37.77492927975947!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80858064c2ef5fef%3A0x4b4b0e26a2c4b6f3!2sSan%20Francisco%2C%20CA!5e0!3m2!1sen!2sus!4v1616462815567!5m2!1sen!2sus"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </div>
  );
};

export default MapBox;
