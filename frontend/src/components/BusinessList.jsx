import {useState, useEffect} from 'react';
import {businessAPI} from '../services/api';
import {Link} from 'react-router-dom';

const BusinessList = () => {
    const [businesses, setBusinesses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchParams, setSearchParams] = useState({
        keyword: '',
        city: '',
        latitude: '',
        longitude: '',
        category: '',
        radiusKm: 5,
        page: 0,
        size: 10
    });

    const addLocation = async (params) => {

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => handleLocationSuccess(position, params), handleLocationNotSupported);
        } else {
            x.innerHTML = "Geolocation is not supported by this browser.";
        }
    }

    const handleLocationSuccess = async (position, params) => {

        params["latitude"] = position.coords.latitude
        params["longitude"] = position.coords.longitude
        const response = await businessAPI.searchBusinesses(params);
        setBusinesses(response.data.content || []);
    }


    const handleLocationNotSupported = () => {
        alert("Sorry, no position available.");
    }

    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setSearchParams(prev => ({
            ...prev,
            [name]: value,
            page: 0 // Reset to first page on new search
        }));
    };

    const searchBusinesses = async () => {
        setLoading(true);
        setError('');

        try {
            // Filter out empty parameters
            const params = Object.fromEntries(
                Object.entries(searchParams).filter(([_, v]) => v !== '')
            );

           addLocation(params)
        } catch (err) {
            setError('Failed to load businesses. Please try again.');
            console.error('Search error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        searchBusinesses();
    };

    const loadNextPage = () => {
        setSearchParams(prev => ({
            ...prev,
            page: prev.page + 1
        }));
    };

    const loadPrevPage = () => {
        setSearchParams(prev => ({
            ...prev,
            page: Math.max(0, prev.page - 1)
        }));
    };

    // Load businesses on component mount and when page changes
    useEffect(() => {
        searchBusinesses();
    }, [searchParams.page]);

    const BusinessCard = ({business}) => (
        <div className="business-card">
            <h3>
                <Link to={`/businesses/${business.id}`}>
                    {business.name}
                </Link>
            </h3>
            <p className="description">{business.description}</p>
            <div className="business-info">
                <p><strong>Address:</strong> {business.address}, {business.city}, {business.state} {business.zipCode}
                </p>
                {business.phoneNumber && <p><strong>Phone:</strong> {business.phoneNumber}</p>}
                {business.website && (
                    <p>
                        <strong>Website:</strong>
                        <a href={business.website} target="_blank" rel="noopener noreferrer">
                            {business.website}
                        </a>
                    </p>
                )}
                {business.categories && business.categories.length > 0 && (
                    <div className="categories">
                        <strong>Categories:</strong>
                        {business.categories.map((category, index) => (
                            <span key={index} className="category-tag">
                {category}
              </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="business-list">
            <h2>Business Directory</h2>

            <form onSubmit={handleSearch} className="search-form">
                <div className="form-row">
                    <div className="form-group">
                        <input
                            type="text"
                            name="keyword"
                            value={searchParams.keyword}
                            onChange={handleInputChange}
                            placeholder="Search businesses..."
                        />
                    </div>
                    <div className="form-group">
                        <input
                            type="text"
                            name="city"
                            value={searchParams.city}
                            onChange={handleInputChange}
                            placeholder="City"
                        />
                    </div>
                    <div className="form-group">
                        <input
                            type="text"
                            name="category"
                            value={searchParams.category}
                            onChange={handleInputChange}
                            placeholder="Category"
                        />
                    </div>
                    <button type="submit" disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            {error && <div className="error-message">{error}</div>}

            {loading && <div className="loading">Loading businesses...</div>}

            <div className="businesses-grid">
                {businesses.length > 0 ? (
                    businesses.map(business => (
                        <BusinessCard key={business.id} business={business}/>
                    ))
                ) : (
                    !loading && <p>No businesses found. Try adjusting your search criteria.</p>
                )}
            </div>

            {businesses.length > 0 && (
                <div className="pagination">
                    <button
                        onClick={loadPrevPage}
                        disabled={searchParams.page === 0 || loading}
                    >
                        Previous
                    </button>
                    <span>Page {searchParams.page + 1}</span>
                    <button
                        onClick={loadNextPage}
                        disabled={loading}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default BusinessList;