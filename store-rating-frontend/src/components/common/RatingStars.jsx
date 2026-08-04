import { useState } from 'react';

export const RatingStars = ({
  rating = 0,
  maxRating = 5,
  onChange,
  readOnly = false,
  size = '1.25rem'
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleMouseEnter = (index) => {
    if (!readOnly) setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (!readOnly) setHoverRating(0);
  };

  const handleClick = (index) => {
    if (!readOnly && onChange) {
      onChange(index);
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <div className="star-rating" onMouseLeave={handleMouseLeave}>
      {[...Array(maxRating)].map((_, idx) => {
        const starValue = idx + 1;
        const isFilled = starValue <= Math.round(displayRating);
        
        return (
          <span
            key={idx}
            className={`star ${isFilled ? 'filled' : ''} ${!readOnly ? 'interactive' : ''}`}
            style={{ fontSize: size }}
            onMouseEnter={() => handleMouseEnter(starValue)}
            onClick={() => handleClick(starValue)}
          >
            ★
          </span>
        );
      })}
    </div>
  );
};
