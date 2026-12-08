```javascript
const WORLD_COUNTRIES_198 = [
  { country: 'Myanmar', flag: '🇲🇲', currency: 'Myanmar Kyat', code: 'MMK', symbol: 'K' },
  { country: 'United States', flag: '🇺🇸', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Japan', flag: '🇯🇵', currency: 'Japanese Yen', code: 'JPY', symbol: '¥' },
  { country: 'Thailand', flag: '🇹🇭', currency: 'Thai Baht', code: 'THB', symbol: '฿' },
  { country: 'Singapore', flag: '🇸🇬', currency: 'Singapore Dollar', code: 'SGD', symbol: 'S$' },
  { country: 'European Union (20 Members)', flag: '🇪🇺', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'United Kingdom', flag: '🇬🇧', currency: 'British Pound', code: 'GBP', symbol: '£' },
  { country: 'China', flag: '🇨🇳', currency: 'Chinese Yuan', code: 'CNY', symbol: '¥' },
  { country: 'Afghanistan', flag: '🇦🇫', currency: 'Afghan Afghani', code: 'AFN', symbol: '؋' },
  { country: 'Albania', flag: '🇦🇱', currency: 'Albanian Lek', code: 'ALL', symbol: 'L' },
  { country: 'Algeria', flag: '🇩🇿', currency: 'Algerian Dinar', code: 'DZD', symbol: 'د.ج' },
  { country: 'Andorra', flag: '🇦🇩', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Angola', flag: '🇦🇴', currency: 'Angolan Kwanza', code: 'AOA', symbol: 'Kz' },
  { country: 'Antigua and Barbuda', flag: '🇦🇬', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Argentina', flag: '🇦🇷', currency: 'Argentine Peso', code: 'ARS', symbol: '$' },
  { country: 'Armenia', flag: '🇦🇲', currency: 'Armenian Dram', code: 'AMD', symbol: '֏' },
  { country: 'Australia', flag: '🇦🇺', currency: 'Australian Dollar', code: 'AUD', symbol: 'A$' },
  { country: 'Austria', flag: '🇦🇹', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Azerbaijan', flag: '🇦🇿', currency: 'Azerbaijani Manat', code: 'AZN', symbol: '₼' },
  { country: 'Bahamas', flag: '🇧🇸', currency: 'Bahamian Dollar', code: 'BSD', symbol: '$' },
  { country: 'Bahrain', flag: '🇧🇭', currency: 'Bahraini Dinar', code: 'BHD', symbol: '.د.ب' },
  { country: 'Bangladesh', flag: '🇧🇩', currency: 'Bangladeshi Taka', code: 'BDT', symbol: '৳' },
  { country: 'Barbados', flag: '🇧🇧', currency: 'Barbadian Dollar', code: 'BBD', symbol: '$' },
  { country: 'Belarus', flag: '🇧🇾', currency: 'Belarusian Ruble', code: 'BYN', symbol: 'Br' },
  { country: 'Belgium', flag: '🇧🇪', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Belize', flag: '🇧🇿', currency: 'Belize Dollar', code: 'BZD', symbol: '$' },
  { country: 'Benin', flag: '🇧🇯', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Bhutan', flag: '🇧🇹', currency: 'Bhutanese Ngultrum', code: 'BTN', symbol: 'Nu.' },
  { country: 'Bolivia', flag: '🇧🇴', currency: 'Bolivian Boliviano', code: 'BOB', symbol: 'Bs.' },
  { country: 'Bosnia and Herzegovina', flag: '🇧🇦', currency: 'Convertible Mark', code: 'BAM', symbol: 'KM' },
  { country: 'Botswana', flag: '🇧🇼', currency: 'Botswana Pula', code: 'BWP', symbol: 'P' },
  { country: 'Brazil', flag: '🇧🇷', currency: 'Brazilian Real', code: 'BRL', symbol: 'R$' },
  { country: 'Brunei', flag: '🇧🇳', currency: 'Brunei Dollar', code: 'BND', symbol: '$' },
  { country: 'Bulgaria', flag: '🇧🇬', currency: 'Bulgarian Lev', code: 'BGN', symbol: 'лв' },
  { country: 'Burkina Faso', flag: '🇧🇫', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Burundi', flag: '🇧🇮', currency: 'Burundian Franc', code: 'BIF', symbol: 'FBu' },
  { country: 'Cabo Verde', flag: '🇨🇻', currency: 'Cape Verdean Escudo', code: 'CVE', symbol: '$' },
  { country: 'Cambodia', flag: '🇰🇭', currency: 'Cambodian Riel', code: 'KHR', symbol: '៛' },
  { country: 'Cameroon', flag: '🇨🇲', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Canada', flag: '🇨🇦', currency: 'Canadian Dollar', code: 'CAD', symbol: 'C$' },
  { country: 'Central African Republic', flag: '🇨🇫', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Chad', flag: '🇹🇩', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Chile', flag: '🇨🇱', currency: 'Chilean Peso', code: 'CLP', symbol: '$' },
  { country: 'Colombia', flag: '🇨🇴', currency: 'Colombian Peso', code: 'COP', symbol: '$' },
  { country: 'Comoros', flag: '🇰🇲', currency: 'Comorian Franc', code: 'KMF', symbol: 'CF' },
  { country: 'Congo (DRC)', flag: '🇨🇩', currency: 'Congolese Franc', code: 'CDF', symbol: 'FC' },
  { country: 'Congo (Republic)', flag: '🇨🇬', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Costa Rica', flag: '🇨🇷', currency: 'Costa Rican Colón', code: 'CRC', symbol: '₡' },
  { country: "Côte d'Ivoire", flag: '🇨🇮', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Croatia', flag: '🇭🇷', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Cuba', flag: '🇨🇺', currency: 'Cuban Peso', code: 'CUP', symbol: '$' },
  { country: 'Cyprus', flag: '🇨🇾', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Czech Republic', flag: '🇨🇿', currency: 'Czech Koruna', code: 'CZK', symbol: 'Kč' },
  { country: 'Denmark', flag: '🇩🇰', currency: 'Danish Krone', code: 'DKK', symbol: 'kr' },
  { country: 'Djibouti', flag: '🇩🇯', currency: 'Djiboutian Franc', code: 'DJF', symbol: 'Fdj' },
  { country: 'Dominica', flag: '🇩🇲', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Dominican Republic', flag: '🇩🇴', currency: 'Dominican Peso', code: 'DOP', symbol: 'RD$' },
  { country: 'Ecuador', flag: '🇪🇨', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Egypt', flag: '🇪🇬', currency: 'Egyptian Pound', code: 'EGP', symbol: 'E£' },
  { country: 'El Salvador', flag: '🇸🇻', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Equatorial Guinea', flag: '🇬🇶', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Eritrea', flag: '🇪🇷', currency: 'Eritrean Nakfa', code: 'ERN', symbol: 'Nfk' },
  { country: 'Estonia', flag: '🇪🇪', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Eswatini', flag: '🇸🇿', currency: 'Swazi Lilangeni', code: 'SZL', symbol: 'L' },
  { country: 'Ethiopia', flag: '🇪🇹', currency: 'Ethiopian Birr', code: 'ETB', symbol: 'Br' },
  { country: 'Fiji', flag: '🇫🇯', currency: 'Fijian Dollar', code: 'FJD', symbol: '$' },
  { country: 'Finland', flag: '🇫🇮', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'France', flag: '🇫🇷', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Gabon', flag: '🇬🇦', currency: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
  { country: 'Gambia', flag: '🇬🇲', currency: 'Gambian Dalasi', code: 'GMD', symbol: 'D' },
  { country: 'Georgia', flag: '🇬🇪', currency: 'Georgian Lari', code: 'GEL', symbol: '₾' },
  { country: 'Germany', flag: '🇩🇪', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Ghana', flag: '🇬🇭', currency: 'Ghanaian Cedi', code: 'GHS', symbol: '₵' },
  { country: 'Greece', flag: '🇬🇷', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Grenada', flag: '🇬🇩', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Guatemala', flag: '🇬🇹', currency: 'Guatemalan Quetzal', code: 'GTQ', symbol: 'Q' },
  { country: 'Guinea', flag: '🇬🇳', currency: 'Guinean Franc', code: 'GNF', symbol: 'FG' },
  { country: 'Guinea-Bissau', flag: '🇬🇼', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Guyana', flag: '🇬🇾', currency: 'Guyanese Dollar', code: 'GYD', symbol: '$' },
  { country: 'Haiti', flag: '🇭🇹', currency: 'Haitian Gourde', code: 'HTG', symbol: 'G' },
  { country: 'Honduras', flag: '🇭🇳', currency: 'Honduran Lempira', code: 'HNL', symbol: 'L' },
  { country: 'Hong Kong', flag: '🇭🇰', currency: 'Hong Kong Dollar', code: 'HKD', symbol: 'HK$' },
  { country: 'Hungary', flag: '🇭🇺', currency: 'Hungarian Forint', code: 'HUF', symbol: 'Ft' },
  { country: 'Iceland', flag: '🇮🇸', currency: 'Icelandic Króna', code: 'ISK', symbol: 'kr' },
  { country: 'India', flag: '🇮🇳', currency: 'Indian Rupee', code: 'INR', symbol: '₹' },
  { country: 'Indonesia', flag: '🇮🇩', currency: 'Indonesian Rupiah', code: 'IDR', symbol: 'Rp' },
  { country: 'Iran', flag: '🇮🇷', currency: 'Iranian Rial', code: 'IRR', symbol: '﷼' },
  { country: 'Iraq', flag: '🇮🇶', currency: 'Iraqi Dinar', code: 'IQD', symbol: 'ع.د' },
  { country: 'Ireland', flag: '🇮🇪', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Israel', flag: '🇮🇱', currency: 'Israeli New Shekel', code: 'ILS', symbol: '₪' },
  { country: 'Italy', flag: '🇮🇹', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Jamaica', flag: '🇯🇲', currency: 'Jamaican Dollar', code: 'JMD', symbol: 'J$' },
  { country: 'Jordan', flag: '🇯🇴', currency: 'Jordanian Dinar', code: 'JOD', symbol: 'JD' },
  { country: 'Kazakhstan', flag: '🇰🇿', currency: 'Kazakhstani Tenge', code: 'KZT', symbol: '₸' },
  { country: 'Kenya', flag: '🇰🇪', currency: 'Kenyan Shilling', code: 'KES', symbol: 'KSh' },
  { country: 'Kiribati', flag: '🇰🇮', currency: 'Australian Dollar', code: 'AUD', symbol: '$' },
  { country: 'Korea (North)', flag: '🇰🇵', currency: 'North Korean Won', code: 'KPW', symbol: '₩' },
  { country: 'Korea (South)', flag: '🇰🇷', currency: 'South Korean Won', code: 'KRW', symbol: '₩' },
  { country: 'Kosovo', flag: '🇽🇰', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Kuwait', flag: '🇰🇼', currency: 'Kuwaiti Dinar', code: 'KWD', symbol: 'KD' },
  { country: 'Kyrgyzstan', flag: '🇰🇬', currency: 'Kyrgyzstani Som', code: 'KGS', symbol: 'с' },
  { country: 'Laos', flag: '🇱🇦', currency: 'Lao Kip', code: 'LAK', symbol: '₭' },
  { country: 'Latvia', flag: '🇱🇻', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Lebanon', flag: '🇱🇧', currency: 'Lebanese Pound', code: 'LBP', symbol: 'ل.ل' },
  { country: 'Lesotho', flag: '🇱🇸', currency: 'Lesotho Loti', code: 'LSL', symbol: 'L' },
  { country: 'Liberia', flag: '🇱🇷', currency: 'Liberian Dollar', code: 'LRD', symbol: '$' },
  { country: 'Libya', flag: '🇱🇾', currency: 'Libyan Dinar', code: 'LYD', symbol: 'LD' },
  { country: 'Liechtenstein', flag: '🇱🇮', currency: 'Swiss Franc', code: 'CHF', symbol: 'CHF' },
  { country: 'Lithuania', flag: '🇱🇹', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Luxembourg', flag: '🇱🇺', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Macau', flag: '🇲🇴', currency: 'Macanese Pataca', code: 'MOP', symbol: 'MOP$' },
  { country: 'Madagascar', flag: '🇲🇬', currency: 'Malagasy Ariary', code: 'MGA', symbol: 'Ar' },
  { country: 'Malawi', flag: '🇲🇼', currency: 'Malawian Kwacha', code: 'MWK', symbol: 'MK' },
  { country: 'Malaysia', flag: '🇲🇾', currency: 'Malaysian Ringgit', code: 'MYR', symbol: 'RM' },
  { country: 'Maldives', flag: '🇲🇻', currency: 'Maldivian Rufiyaa', code: 'MVR', symbol: 'Rf' },
  { country: 'Mali', flag: '🇲🇱', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Malta', flag: '🇲🇹', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Marshall Islands', flag: '🇲🇭', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Mauritania', flag: '🇲🇷', currency: 'Mauritanian Ouguiya', code: 'MRU', symbol: 'UM' },
  { country: 'Mauritius', flag: '🇲🇺', currency: 'Mauritian Rupee', code: 'MUR', symbol: '₨' },
  { country: 'Mexico', flag: '🇲🇽', currency: 'Mexican Peso', code: 'MXN', symbol: '$' },
  { country: 'Micronesia', flag: '🇫🇲', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Moldova', flag: '🇲🇩', currency: 'Moldovan Leu', code: 'MDL', symbol: 'L' },
  { country: 'Monaco', flag: '🇲🇨', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Mongolia', flag: '🇲🇳', currency: 'Mongolian Tögrög', code: 'MNT', symbol: '₮' },
  { country: 'Montenegro', flag: '🇲🇪', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Morocco', flag: '🇲🇦', currency: 'Moroccan Dirham', code: 'MAD', symbol: 'MAD' },
  { country: 'Mozambique', flag: '🇲🇿', currency: 'Mozambican Metical', code: 'MZN', symbol: 'MT' },
  { country: 'Namibia', flag: '🇳🇦', currency: 'Namibian Dollar', code: 'NAD', symbol: '$' },
  { country: 'Nauru', flag: '🇳🇷', currency: 'Australian Dollar', code: 'AUD', symbol: '$' },
  { country: 'Nepal', flag: '🇳🇵', currency: 'Nepalese Rupee', code: 'NPR', symbol: '₨' },
  { country: 'Netherlands', flag: '🇳🇱', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'New Zealand', flag: '🇳🇿', currency: 'New Zealand Dollar', code: 'NZD', symbol: 'NZ$' },
  { country: 'Nicaragua', flag: '🇳🇮', currency: 'Nicaraguan Córdoba', code: 'NIO', symbol: 'C$' },
  { country: 'Niger', flag: '🇳🇪', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Nigeria', flag: '🇳🇬', currency: 'Nigerian Naira', code: 'NGN', symbol: '₦' },
  { country: 'North Macedonia', flag: '🇲🇰', currency: 'Macedonian Denar', code: 'MKD', symbol: 'ден' },
  { country: 'Norway', flag: '🇳🇴', currency: 'Norwegian Krone', code: 'NOK', symbol: 'kr' },
  { country: 'Oman', flag: '🇴🇲', currency: 'Omani Rial', code: 'OMR', symbol: 'ر.ع.' },
  { country: 'Pakistan', flag: '🇵🇰', currency: 'Pakistani Rupee', code: 'PKR', symbol: '₨' },
  { country: 'Palau', flag: '🇵🇼', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Palestine', flag: '🇵🇸', currency: 'Israeli New Shekel', code: 'ILS', symbol: '₪' },
  { country: 'Panama', flag: '🇵🇦', currency: 'Panamanian Balboa', code: 'PAB', symbol: 'B/.' },
  { country: 'Papua New Guinea', flag: '🇵🇬', currency: 'Papua New Guinean Kina', code: 'PGK', symbol: 'K' },
  { country: 'Paraguay', flag: '🇵🇾', currency: 'Paraguayan Guaraní', code: 'PYG', symbol: '₲' },
  { country: 'Peru', flag: '🇵🇪', currency: 'Peruvian Sol', code: 'PEN', symbol: 'S/.' },
  { country: 'Philippines', flag: '🇵🇭', currency: 'Philippine Peso', code: 'PHP', symbol: '₱' },
  { country: 'Poland', flag: '🇵🇱', currency: 'Polish Złoty', code: 'PLN', symbol: 'zł' },
  { country: 'Portugal', flag: '🇵🇹', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Qatar', flag: '🇶🇦', currency: 'Qatari Riyal', code: 'QAR', symbol: 'ر.ق' },
  { country: 'Romania', flag: '🇷🇴', currency: 'Romanian Leu', code: 'RON', symbol: 'lei' },
  { country: 'Russia', flag: '🇷🇺', currency: 'Russian Ruble', code: 'RUB', symbol: '₽' },
  { country: 'Rwanda', flag: '🇷🇼', currency: 'Rwandan Franc', code: 'RWF', symbol: 'FRw' },
  { country: 'Saint Kitts and Nevis', flag: '🇰🇳', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Saint Lucia', flag: '🇱🇨', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Saint Vincent and the Grenadines', flag: '🇻🇨', currency: 'East Caribbean Dollar', code: 'XCD', symbol: '$' },
  { country: 'Samoa', flag: '🇼🇸', currency: 'Samoan Tālā', code: 'WST', symbol: 'T' },
  { country: 'San Marino', flag: '🇸🇲', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'São Tomé and Príncipe', flag: '🇸🇹', currency: 'Dobra', code: 'STN', symbol: 'Db' },
  { country: 'Saudi Arabia', flag: '🇸🇦', currency: 'Saudi Riyal', code: 'SAR', symbol: '﷼' },
  { country: 'Senegal', flag: '🇸🇳', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Serbia', flag: '🇷🇸', currency: 'Serbian Dinar', code: 'RSD', symbol: 'дин.' },
  { country: 'Seychelles', flag: '🇸🇨', currency: 'Seychellois Rupee', code: 'SCR', symbol: '₨' },
  { country: 'Sierra Leone', flag: '🇸🇱', currency: 'Sierra Leonean Leone', code: 'SLE', symbol: 'Le' },
  { country: 'Slovakia', flag: '🇸🇰', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Slovenia', flag: '🇸🇮', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Solomon Islands', flag: '🇸🇧', currency: 'Solomon Islands Dollar', code: 'SBD', symbol: '$' },
  { country: 'Somalia', flag: '🇸🇴', currency: 'Somali Shilling', code: 'SOS', symbol: 'Sh' },
  { country: 'South Africa', flag: '🇿🇦', currency: 'South African Rand', code: 'ZAR', symbol: 'R' },
  { country: 'South Sudan', flag: '🇸🇸', currency: 'South Sudanese Pound', code: 'SSP', symbol: '£' },
  { country: 'Spain', flag: '🇪🇸', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Sri Lanka', flag: '🇱🇰', currency: 'Sri Lankan Rupee', code: 'LKR', symbol: 'Rs' },
  { country: 'Sudan', flag: '🇸🇩', currency: 'Sudanese Pound', code: 'SDG', symbol: 'ج.س.' },
  { country: 'Suriname', flag: '🇸🇷', currency: 'Surinamese Dollar', code: 'SRD', symbol: '$' },
  { country: 'Sweden', flag: '🇸🇪', currency: 'Swedish Krona', code: 'SEK', symbol: 'kr' },
  { country: 'Switzerland', flag: '🇨🇭', currency: 'Swiss Franc', code: 'CHF', symbol: 'CHF' },
  { country: 'Syria', flag: '🇸🇾', currency: 'Syrian Pound', code: 'SYP', symbol: '£' },
  { country: 'Taiwan', flag: '🇹🇼', currency: 'New Taiwan Dollar', code: 'TWD', symbol: 'NT$' },
  { country: 'Tajikistan', flag: '🇹🇯', currency: 'Tajikistani Somoni', code: 'TJS', symbol: 'ЅМ' },
  { country: 'Tanzania', flag: '🇹🇿', currency: 'Tanzanian Shilling', code: 'TZS', symbol: 'TSh' },
  { country: 'Timor-Leste', flag: '🇹🇱', currency: 'US Dollar', code: 'USD', symbol: '$' },
  { country: 'Togo', flag: '🇹🇬', currency: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
  { country: 'Tonga', flag: '🇹🇴', currency: 'Tongan Paʻanga', code: 'TOP', symbol: 'T$' },
  { country: 'Trinidad and Tobago', flag: '🇹🇹', currency: 'Trinidad & Tobago Dollar', code: 'TTD', symbol: 'TT$' },
  { country: 'Tunisia', flag: '🇹🇳', currency: 'Tunisian Dinar', code: 'TND', symbol: 'د.ت' },
  { country: 'Turkey', flag: '🇹🇷', currency: 'Turkish Lira', code: 'TRY', symbol: '₺' },
  { country: 'Turkmenistan', flag: '🇹🇲', currency: 'Turkmenistan Manat', code: 'TMT', symbol: 'm' },
  { country: 'Tuvalu', flag: '🇹🇻', currency: 'Australian Dollar', code: 'AUD', symbol: '$' },
  { country: 'Uganda', flag: '🇺🇬', currency: 'Ugandan Shilling', code: 'UGX', symbol: 'USh' },
  { country: 'Ukraine', flag: '🇺🇦', currency: 'Ukrainian Hryvnia', code: 'UAH', symbol: '₴' },
  { country: 'United Arab Emirates', flag: '🇦🇪', currency: 'UAE Dirham', code: 'AED', symbol: 'د.إ' },
  { country: 'Uruguay', flag: '🇺🇾', currency: 'Uruguayan Peso', code: 'UYU', symbol: '$U' },
  { country: 'Uzbekistan', flag: '🇺🇿', currency: 'Uzbekistani Som', code: 'UZS', symbol: 'soʻm' },
  { country: 'Vanuatu', flag: '🇻🇺', currency: 'Vanuatu Vatu', code: 'VUV', symbol: 'VT' },
  { country: 'Vatican City', flag: '🇻🇦', currency: 'Euro', code: 'EUR', symbol: '€' },
  { country: 'Venezuela', flag: '🇻🇪', currency: 'Venezuelan Bolívar', code: 'VES', symbol: 'Bs.' },
  { country: 'Vietnam', flag: '🇻🇳', currency: 'Vietnamese Đồng', code: 'VND', symbol: '₫' },
  { country: 'Yemen', flag: '🇾🇪', currency: 'Yemeni Rial', code: 'YER', symbol: '﷼' },
  { country: 'Zambia', flag: '🇿🇲', currency: 'Zambian Kwacha', code: 'ZMW', symbol: 'ZK' },
  { country: 'Zimbabwe', flag: '🇿🇼', currency: 'Zimbabwe Gold', code: 'ZiG', symbol: 'ZiG' }
];

let state = {
  fxRates: {},
  myanmarData: null,
  cryptoCoins: [],
  stocks: [],
  indices: [],
  news: [],
  watchlist: [],
  activePeriod: '7D',
  chartInstance: null,
  adminToken: localStorage.getItem('wx_admin_token') || null
};

function updateMMTClock() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const mmt = new Date(utcMs + 6.5 * 3600000);
  document.getElementById('mmtClock').textContent = mmt.toTimeString().slice(0, 8) + ' (UTC+6:30)';
}
setInterval(updateMMTClock, 1000);
updateMMTClock();

async function trackVisit(page, category) {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, category })
    });
    const res = await fetch('/api/analytics/public');
    const data = await res.json();
    document.getElementById('headerActiveUsers').textContent = data.activeUsers;
    document.getElementById('headerTotalVisitors').textContent = data.totalVisitors;
    document.getElementById('kpiVisitorsSummary').textContent = `${data.totalVisitors} Unique (${data.totalPageViews} Views)`;
    document.getElementById('kpiVisitorsBreakdown').textContent = `Today: ${data.visitorsToday} | Week: ${data.visitorsWeek} | Month: ${data.visitorsMonth}`;
  } catch (e) { console.error(e); }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById(`tab-${tab}`).classList.add('active');
    trackVisit(`/${tab}`, btn.textContent.trim());
  });
});

async function initPlatform() {
  await trackVisit('/', 'Global Dashboard');
  await Promise.all([
    loadWatchlist(),
    loadFxData(),
    loadMyanmarData(),
    loadCryptoData(),
    loadStocksData(),
    loadEconomicCalendar(),
    loadNewsData()
  ]);
  loadSelectedChart();
}

async function loadWatchlist() {
  const res = await fetch('/api/watchlist');
  const data = await res.json();
  state.watchlist = data.items || [];
  document.getElementById('watchlistCount').textContent = state.watchlist.length;
  renderWatchlist();
}

async function toggleWatchlist(asset) {
  const res = await fetch('/api/watchlist/toggle', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ asset })
  });
  const data = await res.json();
  state.watchlist = data.items || [];
  document.getElementById('watchlistCount').textContent = state.watchlist.length;
  renderWatchlist();
  renderMyanmarRates();
  renderFxTable();
  renderCryptoTable();
  renderStocksTable();
}

async function loadMyanmarData() {
  const res = await fetch('/api/myanmar/rates');
  state.myanmarData = await res.json();

  const localRates = state.myanmarData.localMarket?.rates || [];
  const usdPair = localRates.find(r => r.currency === 'USD');

  if (usdPair) {
    document.getElementById('kpiMmkRate').textContent = `${usdPair.buy.toLocaleString()} / ${usdPair.sell.toLocaleString()} MMK`;
    document.getElementById('kpiMmkTime').textContent = `Local Market • ${state.myanmarData.localMarket.updatedAtMMT}`;
  } else {
    document.getElementById('kpiMmkRate').textContent = 'Feed Standby';
  }

  document.getElementById('mmkLocalTimestamp').textContent = `Last Updated: ${state.myanmarData.localMarket?.updatedAtMMT || 'N/A'} | Source: ${state.myanmarData.localMarket?.source}`;
  document.getElementById('cbmTimestamp').textContent = `CBM Reference Time: ${state.myanmarData.officialMarket?.timestamp || ''}`;

  const intlRate = state.myanmarData.internationalMarket?.usdToMmk;
  document.getElementById('intlMmkRate').textContent = intlRate ? `${Number(intlRate).toLocaleString()} MMK / USD` : 'Unavailable';
  document.getElementById('intlMmkSource').textContent = state.myanmarData.internationalMarket?.source || '';

  const convSelect = document.getElementById('mmkConvCurrency');
  convSelect.innerHTML = localRates.map(r => `<option value="${r.currency}">${r.currency} (Buy: ${r.buy})</option>`).join('');
  convertMmkLocal();
  renderMyanmarRates();
}

function renderMyanmarRates() {
  const query = (document.getElementById('mmkSearchInput')?.value || '').toLowerCase();
  const rates = state.myanmarData?.localMarket?.rates || [];
  const filtered = rates.filter(r => r.currency.toLowerCase().includes(query));

  const tbody = document.getElementById('mmkLocalTableBody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6">No Myanmar market rates matching query or feed temporarily unavailable.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(r => {
    const starred = state.watchlist.includes(`${r.currency}/MMK`) ? '★' : '☆';
    return `
      <tr>
        <td><strong>${r.currency} / MMK</strong></td>
        <td class="text-green"><strong>${r.buy.toLocaleString()} K</strong></td>
        <td class="text-orange"><strong>${r.sell.toLocaleString()} K</strong></td>
        <td>${r.mid.toLocaleString()} K</td>
        <td>${r.spread.toLocaleString()} K</td>
        <td><button class="btn-watch" onclick="toggleWatchlist('${r.currency}/MMK')">${starred}</button></td>
      </tr>
    `;
  }).join('');
}

function convertMmkLocal() {
  const amt = parseFloat(document.getElementById('mmkConvAmount').value) || 0;
  const code = document.getElementById('mmkConvCurrency').value;
  const pair = (state.myanmarData?.localMarket?.rates || []).find(r => r.currency === code);
  if (!pair) return;
  document.getElementById('mmkConvOutput').textContent =
    `Buy Value: ${(amt * pair.buy).toLocaleString()} MMK | Sell Value: ${(amt * pair.sell).toLocaleString()} MMK`;
}

async function loadFxData() {
  const res = await fetch('/api/fx/latest');
  const data = await res.json();
  state.fxRates = data.rates || {};
  document.getElementById('fxFeedMeta').textContent = `Source: ${data.source} • Updated: ${data.updatedAt}`;

  const uniqueCodes = [...new Set(WORLD_COUNTRIES_198.map(c => c.code))].sort();
  const opts = uniqueCodes.map(c => `<option value="${c}">${c}</option>`).join('');
  document.getElementById('fxFrom').innerHTML = opts;
  document.getElementById('fxTo').innerHTML = opts;
  document.getElementById('fxFrom').value = 'USD';
  document.getElementById('fxTo').value = 'JPY';
  runGlobalFxConverter();
  renderFxTable();
}

function runGlobalFxConverter() {
  const amt = parseFloat(document.getElementById('fxAmount').value) || 0;
  const from = document.getElementById('fxFrom').value;
  const to = document.getElementById('fxTo').value;
  if (!state.fxRates[from] || !state.fxRates[to]) return;
  const converted = (amt / state.fxRates[from]) * state.fxRates[to];
  document.getElementById('fxConvResult').textContent = `${amt.toLocaleString()} ${from} = ${converted.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;
}

function renderFxTable() {
  const q = (document.getElementById('fxSearchInput')?.value || '').toLowerCase();
  const filtered = WORLD_COUNTRIES_198.filter(c =>
    c.country.toLowerCase().includes(q) ||
    c.currency.toLowerCase().includes(q) ||
    c.code.toLowerCase().includes(q)
  );

  document.getElementById('fxTableBody').innerHTML = filtered.map(c => {
    const rate = state.fxRates[c.code];
    const inv = rate ? (1 / rate).toFixed(5) : 'N/A';
    const starred = state.watchlist.includes(c.code) ? '★' : '☆';
    return `
      <tr>
        <td>${c.flag} <strong>${c.country}</strong></td>
        <td>${c.currency} (${c.symbol})</td>
        <td><span class="text-gold">${c.code}</span></td>
        <td>${rate ? rate.toLocaleString(undefined, { maximumFractionDigits: 4 }) : 'Feed N/A'}</td>
        <td>${inv}</td>
        <td><button class="btn-watch" onclick="toggleWatchlist('${c.code}')">${starred}</button></td>
      </tr>
    `;
  }).join('');
}

async function loadCryptoData() {
  const res = await fetch('/api/crypto/markets');
  const data = await res.json();
  state.cryptoCoins = data.coins || [];

  const totalCap = data.global?.total_market_cap?.usd;
  const btcDom = data.global?.market_cap_percentage?.btc;
  if (totalCap) document.getElementById('kpiCryptoCap').textContent = `$${(totalCap / 1e12).toFixed(2)}T`;
  if (btcDom) document.getElementById('kpiBtcDom').textContent = `BTC Dominance: ${btcDom.toFixed(1)}% • ${data.status}`;

  renderCryptoTable();
  updateDashboardMovers();
}

function fmtPct(val) {
  if (val == null) return '<span class="muted">N/A</span>';
  const cls = val >= 0 ? 'text-green' : 'text-red';
  return `<span class="${cls}">${val >= 0 ? '+' : ''}${val.toFixed(2)}%</span>`;
}

function renderCryptoTable() {
  const q = (document.getElementById('cryptoSearchInput')?.value || '').toLowerCase();
  const filtered = state.cryptoCoins.filter(c =>
    c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
  );

  document.getElementById('cryptoTableBody').innerHTML = filtered.map(c => {
    const starred = state.watchlist.includes(c.id) ? '★' : '☆';
    return `
      <tr>
        <td>#${c.market_cap_rank}</td>
        <td><img src="${c.image}" width="18" height="18" style="vertical-align:middle;margin-right:6px"/> <strong>${c.name}</strong> <span class="muted">${c.symbol.toUpperCase()}</span></td>
        <td><strong>$${c.current_price.toLocaleString()}</strong></td>
        <td>${fmtPct(c.price_change_percentage_24h)}</td>
        <td>${fmtPct(c.price_change_percentage_7d_in_currency)}</td>
        <td>${fmtPct(c.price_change_percentage_30d_in_currency)}</td>
        <td>${fmtPct(c.price_change_percentage_1y_in_currency)}</td>
        <td>$${(c.market_cap / 1e9).toFixed(2)}B</td>
        <td>$${(c.total_volume / 1e9).toFixed(2)}B</td>
        <td>
          <button class="btn-watch" onclick="inspectChart('crypto:${c.id}')">Chart</button>
          <button class="btn-watch" onclick="toggleWatchlist('${c.id}')">${starred}</button>
        </td>
      </tr>
    `;
  }).join('');
}

async function loadStocksData() {
  const res = await fetch('/api/stocks/overview');
  const data = await res.json();
  state.indices = data.indices || [];
  state.stocks = data.stocks || [];

  const sp = state.indices.find(i => i.symbol === '^GSPC');
  if (sp && sp.price) {
    document.getElementById('kpiSp500').textContent = sp.price.toLocaleString();
    document.getElementById('kpiSp500Sub').innerHTML = `${fmtPct(sp.changePercent)} • ${sp.marketState}`;
  }

  document.getElementById('indicesGrid').innerHTML = state.indices.map(idx => `
    <div class="index-box">
      <div class="muted">${idx.country} • ${idx.exchange}</div>
      <h4>${idx.name} (${idx.symbol})</h4>
      <div class="kpi-value">${idx.price ? idx.price.toLocaleString() : 'Closed / N/A'}</div>
      <div>${fmtPct(idx.changePercent)} <small class="muted">(${idx.marketState})</small></div>
    </div>
  `).join('');

  renderStocksTable();
}

function renderStocksTable() {
  const q = (document.getElementById('stockSearchInput')?.value || '').toLowerCase();
  const filtered = state.stocks.filter(s =>
    s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q) || s.country.toLowerCase().includes(q)
  );

  document.getElementById('stocksTableBody').innerHTML = filtered.map(s => {
    const starred = state.watchlist.includes(s.symbol) ? '★' : '☆';
    return `
      <tr>
        <td><strong class="text-gold">${s.symbol}</strong></td>
        <td>${s.name}</td>
        <td>${s.country} (${s.exchange})</td>
        <td>${s.price != null ? `${s.price.toLocaleString()} ${s.currency}` : 'Feed Standby'}</td>
        <td>${s.change != null ? s.change.toFixed(2) : '--'}</td>
        <td>${fmtPct(s.changePercent)}</td>
        <td><small class="muted">${s.sessionStatus}</small></td>
        <td>
          <button class="btn-watch" onclick="inspectChart('stock:${s.symbol}')">Chart</button>
          <button class="btn-watch" onclick="toggleWatchlist('${s.symbol}')">${starred}</button>
        </td>
      </tr>
    `;
  }).join('');
}

document.querySelectorAll('.period-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.activePeriod = btn.dataset.period;
    loadSelectedChart();
  });
});

function inspectChart(selectorVal) {
  const sel = document.getElementById('chartAssetSelector');
  if (![...sel.options].some(o => o.value === selectorVal)) {
    const opt = document.createElement('option');
    opt.value = selectorVal;
    opt.textContent = selectorVal;
    sel.appendChild(opt);
  }
  sel.value = selectorVal;
  document.querySelector('[data-tab="dashboard"]').click();
  loadSelectedChart();
}

async function loadSelectedChart() {
  const val = document.getElementById('chartAssetSelector').value;
  const period = state.activePeriod;
  const parts = val.split(':');
  let url = '';

  if (parts[0] === 'crypto') url = `/api/crypto/history/${parts[1]}?period=${period}`;
  else if (parts[0] === 'fx') url = `/api/fx/history?base=${parts[1]}&target=${parts[2]}&period=${period}`;
  else if (parts[0] === 'stock') url = `/api/stocks/history/${encodeURIComponent(parts[1])}?period=${period}`;

  let data = { series: [] };
  try {
    const res = await fetch(url);
    data = await res.json();
  } catch (_) {}

  document.getElementById('chartTitle').textContent = `Historical Performance: ${parts.slice(1).join('/')} (${period})`;
  let series = Array.isArray(data.series) ? data.series : [];
  let sourceText = data.source || 'Market Feed';

  // Fallback to live/cached spot price point if upstream historical series is empty
  if (series.length === 0) {
    const nowLabel = new Date().toISOString().slice(0, 16);
    if (parts[0] === 'crypto') {
      const coin = state.cryptoCoins.find(c => c.id === parts[1]);
      if (coin && Number.isFinite(Number(coin.current_price))) {
        series = [{ date: nowLabel, value: Number(coin.current_price) }];
        sourceText = 'Latest Spot Price Fallback (Historical series rate-limited)';
      }
    } else if (parts[0] === 'stock') {
      const item = [...state.indices, ...state.stocks].find(s => s.symbol === parts[1]);
      if (item && Number.isFinite(Number(item.price))) {
        series = [{ date: nowLabel, value: Number(item.price) }];
        sourceText = 'Latest Quote Fallback (Historical series rate-limited)';
      }
    } else if (parts[0] === 'fx') {
      const baseRate = state.fxRates[parts[1]];
      const targetRate = state.fxRates[parts[2]];
      if (baseRate && targetRate) {
        series = [{ date: nowLabel, value: Number((targetRate / baseRate).toFixed(4)) }];
        sourceText = 'Latest FX Rate Fallback (Historical series rate-limited)';
      }
    }
  }

  document.getElementById('chartMeta').textContent = series.length > 0
    ? `Source: ${sourceText}`
    : (data.message || 'Upstream historical chart feed temporarily rate-limited.');

  const ctx = document.getElementById('mainMarketChart').getContext('2d');
  if (state.chartInstance) state.chartInstance.destroy();

  const labels = series.map(p => p.date);
  const values = series.map(p => p.value);

  state.chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: parts.slice(1).join('/'),
        data: values,
        borderColor: '#facc15',
        backgroundColor: 'rgba(249, 115, 22, 0.16)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.25,
        pointRadius: series.length === 1 ? 5 : 1.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#f8fafc' } } },
      scales: {
        x: { ticks: { color: '#94a3b8', maxTicksLimit: 10 }, grid: { color: '#1e2430' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e2430' } }
      }
    }
  });
}

function updateDashboardMovers() {
  const sorted = [...state.cryptoCoins].filter(c => c.price_change_percentage_24h != null)
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
  const gainers = sorted.slice(0, 5);
  const losers = sorted.slice(-5).reverse();

  document.getElementById('dashboardGainers').innerHTML = gainers.map(c =>
    `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #262c3a">
      <span><strong>${c.name}</strong> (${c.symbol.toUpperCase()})</span>
      <span>$${c.current_price.toLocaleString()} ${fmtPct(c.price_change_percentage_24h)}</span>
    </div>`
  ).join('');

  document.getElementById('dashboardLosers').innerHTML = losers.map(c =>
    `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #262c3a">
      <span><strong>${c.name}</strong> (${c.symbol.toUpperCase()})</span>
      <span>$${c.current_price.toLocaleString()} ${fmtPct(c.price_change_percentage_24h)}</span>
    </div>`
  ).join('');
}

async function loadEconomicCalendar() {
  const res = await fetch('/api/economic-calendar');
  const data = await res.json();
  document.getElementById('calendarTableBody').innerHTML = (data.events || []).map(e => `
    <tr>
      <td>${e.date}</td>
      <td>${e.time}</td>
      <td>${e.flag} ${e.country}</td>
      <td><strong>${e.event}</strong></td>
      <td><span class="${e.importance === 'HIGH' ? 'text-orange' : 'text-gold'}">${e.importance}</span></td>
      <td>${e.forecast}</td>
      <td>${e.previous}</td>
    </tr>
  `).join('');
}

async function loadNewsData() {
  const res = await fetch('/api/news');
  const data = await res.json();
  state.news = data.articles || [];
  renderNews();
}

function renderNews() {
  const q = (document.getElementById('newsSearchInput')?.value || '').toLowerCase();
  const filtered = state.news.filter(n => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q));
  document.getElementById('newsGrid').innerHTML = filtered.length ? filtered.map(n => `
    <div class="news-card">
      <span class="tier-badge">${n.category}</span>
      <h4 style="margin:0.4rem 0"><a href="${n.link}" target="_blank" rel="noopener">${n.title}</a></h4>
      <small class="muted">${n.source} • ${n.pubDate}</small>
    </div>
  `).join('') : '<p class="muted">No matching financial headlines.</p>';
}

function renderWatchlist() {
  const grid = document.getElementById('watchlistGrid');
  if (!state.watchlist.length) {
    grid.innerHTML = '<p class="muted">No assets saved yet. Click ☆ next to any currency, MMK pair, crypto, or stock.</p>';
    return;
  }
  grid.innerHTML = state.watchlist.map(item => `
    <div class="watch-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong class="text-gold">${item}</strong>
        <button class="btn-watch" onclick="toggleWatchlist('${item}')">Remove</button>
      </div>
      <small class="muted">Tracked in Wealth Exchange Personal Watchlist</small>
    </div>
  `).join('');
}

function openAdminModal() {
  document.getElementById('adminModal').classList.remove('hidden');
  if (state.adminToken) {
    document.getElementById('adminLoginView').classList.add('hidden');
    document.getElementById('adminDashboardView').classList.remove('hidden');
    loadAdminAnalytics();
  }
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.add('hidden');
}

async function submitAdminLogin() {
  const username = document.getElementById('adminUser').value;
  const password = document.getElementById('adminPass').value;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (data.success) {
    state.adminToken = data.token;
    localStorage.setItem('wx_admin_token', data.token);
    document.getElementById('adminLoginView').classList.add('hidden');
    document.getElementById('adminDashboardView').classList.remove('hidden');
    loadAdminAnalytics();
  } else {
    document.getElementById('adminLoginError').textContent = data.message;
  }
}

async function loadAdminAnalytics() {
  const start = document.getElementById('admStartDate').value;
  const end = document.getElementById('admEndDate').value;
  const params = new URLSearchParams();
  if (start) params.set('start', start);
  if (end) params.set('end', end);

  const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
    headers: { Authorization: `Bearer ${state.adminToken}` }
  });
  if (res.status === 403) {
    localStorage.removeItem('wx_admin_token');
    state.adminToken = null;
    document.getElementById('adminLoginView').classList.remove('hidden');
    document.getElementById('adminDashboardView').classList.add('hidden');
    return;
  }
  const d = await res.json();
  document.getElementById('admTotalVisitors').textContent = d.uniqueVisitorsTotal;
  document.getElementById('admToday').textContent = d.visitorsToday;
  document.getElementById('admWeek').textContent = d.visitorsWeek;
  document.getElementById('admMonthYear').textContent = `${d.visitorsMonth} / ${d.visitorsYear}`;
  document.getElementById('admActive').textContent = d.activeUsersNow;
  document.getElementById('admViews').textContent = d.totalPageViews;

  document.getElementById('admTopPages').innerHTML = (d.topPages || []).map(([p, c]) => `<li><span>${p}</span><strong>${c}</strong></li>`).join('');
  document.getElementById('admTopCategories').innerHTML = (d.topCategories || []).map(([cat, c]) => `<li><span>${cat}</span><strong>${c}</strong></li>`).join('');
}

async function exportAdminReport(format) {
  const start = document.getElementById('admStartDate').value;
  const end = document.getElementById('admEndDate').value;
  const params = new URLSearchParams({ format });
  if (start) params.set('start', start);
  if (end) params.set('end', end);

  const res = await fetch(`/api/admin/export?${params.toString()}`, {
    headers: { Authorization: `Bearer ${state.adminToken}` }
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = format === 'excel' ? 'wealth-exchange-analytics.xls' : 'wealth-exchange-analytics.csv';
  a.click();
}

initPlatform();
