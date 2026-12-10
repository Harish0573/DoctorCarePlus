import React, { useState } from 'react';
import { Container, Form, Button, Row, Col, Alert } from 'react-bootstrap';

const AddClinic = () => {
  const [clinic, setClinic] = useState({
    name: '',
    address: '',
    district: '',
    phone: '',
    email: '',
    specialization: '',
    description: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setClinic({ ...clinic, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // TODO: Send to backend via API
    console.log('Clinic data:', clinic);
    setSubmitted(true);
    setClinic({
      name: '',
      address: '',
      district: '',
      phone: '',
      email: '',
      specialization: '',
      description: '',
    });
  };

  return (
    <Container className="py-5">
      <h2 className="mb-4 text-center">Add Your Hospital / Clinic</h2>

      {submitted && <Alert variant="success">Clinic submitted successfully!</Alert>}

      <Form onSubmit={handleSubmit}>
        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="clinicName">
              <Form.Label>Clinic Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={clinic.name}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="district">
              <Form.Label>District</Form.Label>
              <Form.Control
                type="text"
                name="district"
                value={clinic.district}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3" controlId="address">
          <Form.Label>Address</Form.Label>
          <Form.Control
            type="text"
            name="address"
            value={clinic.address}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Row className="mb-3">
          <Col md={6}>
            <Form.Group controlId="phone">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                value={clinic.phone}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={clinic.email}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3" controlId="specialization">
          <Form.Label>Specialization</Form.Label>
          <Form.Control
            type="text"
            name="specialization"
            value={clinic.specialization}
            onChange={handleChange}
            placeholder="e.g. Cardiology, Pediatrics"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="description">
          <Form.Label>Short Description</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            name="description"
            value={clinic.description}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <div className="text-center">
          <Button type="submit" variant="primary">
            Submit Clinic Info
          </Button>
        </div>
      </Form>
    </Container>
  );
};

export default AddClinic;
