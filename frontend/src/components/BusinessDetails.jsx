import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { businessAPI } from '../services/api';

const BusinessDetails = () => {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBusiness = async () => {
      if (!id) {
        setError('Business ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        const response = await businessAPI.getBusinessById(id);
        setBusiness(response.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Business not found');
        } else {
          setError('Failed to load business details. Please try again.');
        }
        console.error('Error fetching business:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, [id]);

  if (loading) {
    return <div className="loading">Loading business details...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <Link to="/businesses" className="back-link">
          ← Back to Business Directory
        </Link>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="error-container">
        <div className="error-message">Business not found</div>
        <Link to="/businesses" className="back-link">
          ← Back to Business Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="business-details">
      <Link to="/businesses" className="back-link">
        ← Back to Business Directory
      </Link>

      <div className="business-header">
        <h1>{business.name}</h1>
        {business.categories && business.categories.length > 0 && (
          <div className="categories">
            {business.categories.map((category, index) => (
              <span key={index} className="category-tag">
                {category}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="business-content">
        <div className="business-info">
          {business.description && (
            <div className="description-section">
              <h3>About</h3>
              <p>{business.description}</p>
            </div>
          )}

          <div className="contact-info">
            <h3>Contact Information</h3>

            <div className="info-item">
              <strong>Address:</strong>
              <div className="address">
                {business.address}<br/>
                {business.city}, {business.state} {business.zipCode}
              </div>
            </div>

            {business.phoneNumber && (
              <div className="info-item">
                <strong>Phone:</strong>
                <a href={`tel:${business.phoneNumber}`}>{business.phoneNumber}</a>
              </div>
            )}

            {business.website && (
              <div className="info-item">
                <strong>Website:</strong>
                <a href={business.website} target="_blank" rel="noopener noreferrer">
                  {business.website}
                </a>
              </div>
            )}
          </div>

          {(business.latitude && business.longitude) && (
            <div className="location-info">
              <h3>Location</h3>
              <p>
                Latitude: {business.latitude}<br/>
                Longitude: {business.longitude}
              </p>
              <div className="map-links">
                <a
                  href={`https://www.google.com/maps?q=${business.latitude},${business.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link"
                >
                  View on Google Maps
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link"
                >
                  Get Directions
                </a>
              </div>
            </div>
          )}

          {business.owner && (
            <div className="owner-info">
              <h3>Business Owner</h3>
              <p>{business.owner.firstName} {business.owner.lastName}</p>
              {business.owner.email && (
                <p>
                  <a href={`mailto:${business.owner.email}`}>
                    {business.owner.email}
                  </a>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="business-sidebar">
          <div className="quick-actions">
            <h3>Quick Actions</h3>

            {business.phoneNumber && (
              <a href={`tel:${business.phoneNumber}`} className="action-btn call-btn">
                📞 Call Now
              </a>
            )}

            {business.website && (
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn website-btn"
              >
                🌐 Visit Website
              </a>
            )}

            {(business.latitude && business.longitude) && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn directions-btn"
              >
                🗺️ Get Directions
              </a>
            )}
          </div>

          <div className="business-stats">
            <h3>Business Info</h3>
            <div className="stat-item">
              <strong>Business ID:</strong> {business.id}
            </div>
            {business.createdAt && (
              <div className="stat-item">
                <strong>Established:</strong> {new Date(business.createdAt).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessDetails;