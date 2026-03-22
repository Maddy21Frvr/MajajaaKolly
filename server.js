'use strict';
const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const path       = require('path');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: '*' } });
app.use(express.static(path.join(__dirname, 'public')));

// ═══════════════════════════════════════════════════════════════
// CANONICAL RANKED LISTS
// Ordered from most important (#1) to least important.
// Split into groups of 10:
//   Group A = positions  1-10  (most important)
//   Group B = positions 11-20
//   ...
//   Group J = positions 91-100 (least important)
// Within each group, position 1 = top of that tier, 10 = bottom.
// ═══════════════════════════════════════════════════════════════
const CANONICAL = {

  actors: [
    // A (1-10) — all-time legends
    "Rajinikanth","Kamal Haasan","Vijay","Ajith Kumar","Suriya",
    "Vikram","Dhanush","Vijay Sethupathi","Sivakarthikeyan","Prabhudeva",
    // B (11-20)
    "Karthi","Arya","Jayam Ravi","Vishal","Silambarasan",
    "Bobby Simha","Sathyaraj","Samuthirakani","Kishore","Aravind Swamy",
    // C (21-30)
    "Vijayakanth","Nassar","Arun Vijay","Vijay Antony","Siddharth",
    "Raghava Lawrence","Soori","Yogi Babu","Atharvaa","Harish Kalyan",
    // D (31-40)
    "Napoleon","Mohan","Prashanth","Sarath Kumar","Prabhu",
    "Jai","Bharath","Srikanth","Vikram Prabhu","Vineeth",
    // E (41-50)
    "Mime Gopi","Nandha","Karthik Sivakumar","Bose Venkat","Munishkanth",
    "Daniel Annie Pope","Karunakaran","Radharavi","Anandaraj","Ilavarasu",
    // F (51-60)
    "Robo Shankar","Lollu Sabha Maran","Thiagarajan","Delhi Ganesh","Pandiarajan",
    "Mottai Rajendran","Singamuthu","Thambi Ramaiah","Ramesh Thilak","Pugazh",
    // G (61-70)
    "Ma Ka Pa Anand","Charle","S.V. Shekar","Karthik Kumar","Manobala",
    "Loose Mohan","Chinni Jayanth","Nellai Saravanan","Pyramid Natarajan","Thavakalai",
    // H (71-80)
    "Redin Kingsley","Bala Saravanan","RJ Balaji","Sathish","Vivek Prasanna",
    "Murugesan","Balachandran","Nalla Perumal","Kella Ravi","Swaminathan",
    // I (81-90)
    "Powerstar Srinivasan","Praveen Kumar","Vickram","Lollu Sabha Jeeva","Manivannan",
    "T.S. Muthaiah","Suruli Rajan","Major Sundarrajan","Kaka Radhakrishnan","Ganthimathi",
    // J (91-100)
    "N.S. Krishnan","Nagesh","Cho Ramaswamy","Vennira Aadai Moorthy","Venniradai Moorthy",
    "Vidyullekha Raman","Thengai Srinivasan","Ramarajan","Kovaiselvam","Singamuthu Jr"
  ],

  actresses: [
    // A
    "Nayanthara","Sai Pallavi","Trisha","Jyotika","Samantha Ruth Prabhu",
    "Keerthy Suresh","Revathi","Aishwarya Rajesh","Meena","Simran",
    // B
    "Anushka Shetty","Tamannaah","Kajal Aggarwal","Ramya Krishnan","Sneha",
    "Amala Paul","Aditi Balan","Malavika Mohanan","Kushboo","Urvashi",
    // C
    "Hansika Motwani","Andrea Jeremiah","Pooja Hegde","Shruti Haasan","Lakshmi Menon",
    "Priya Bhavani Shankar","Rashmika Mandanna","Rakul Preet Singh","Anjali","Divyansha Kaushik",
    // D
    "Saranya Ponvannan","Bhanupriya","Shobana","Roja (actress)","Suhasini",
    "Nithya Menen","Nazriya Nazim","Madonna Sebastian","Radhika Sarathkumar","Rekha",
    // E
    "Parvathy Thiruvothu","Asha Sarath","Geetha","Devayani","Kanaka",
    "Oviya","Varalaxmi Sarathkumar","Ritika Singh","Anandhi","Indhuja Ravichandran",
    // F
    "Aishwarya Lekshmi","Darshana Banik","Eesha Rebba","Raiza Wilson","Vani Bhojan",
    "Ivana","Iswarya Menon","Arthana Binu","Remya Nambeesan","Nikhila Vimal",
    // G
    "Swasika","Prayaga Martin","Riythvika","Dhansika","Sshivada",
    "Abirami","Mahima Nambiar","Poonam Bajwa","Catherine Tresa","Piaa Bajpai",
    // H
    "Sunaina","Lakshmi Rai","Meghana Raj","Kriti Kharbanda","Amy Jackson",
    "Vedhika","Bindu Madhavi","Madhu Shalini","Charmy Kaur","Neetu Chandra",
    // I
    "Vijayalakshmi","Sangeetha","Rekha Krishnappa","Kavitha (actress)","Kanmani (actress)",
    "Chithra Shenoy","Ranjitha","Malathi","Shilpa (actress)","Saritha",
    // J
    "Sana Khan","Poonam (Tamil)","Komal (Tamil)","Ambika","Nalini",
    "Radha","Sridevi (early Tamil)","Manorama","Kalpana","Savitha"
  ],

  movies: [
    // A — pantheon classics
    "Nayakan (1987)","Roja (1992)","Thevar Magan (1992)","Thalapathi (1991)","Baashha (1995)",
    "Mouna Ragam (1986)","Bombay (1995)","Indian (1996)","Alaipayuthey (2000)","Enthiran (2010)",
    // B — modern classics
    "Vinnaithaandi Varuvaayaa (2010)","Kaakha Kaakha (2003)","Pithamagan (2003)","Aadukalam (2011)","96 (2018)",
    "Vikram Vedha (2017)","Super Deluxe (2019)","Soorarai Pottru (2020)","Jai Bhim (2021)","Karnan (2021)",
    // C — acclaimed + blockbusters
    "Padayappa (1999)","Dasavathaaram (2008)","Master (2021)","Vikram (2022)","Asuran (2019)",
    "Maryan (2013)","Vada Chennai (2018)","Kaithi (2019)","Sarpatta Parambarai (2021)","Ponniyin Selvan I (2022)",
    // D
    "Kabali (2016)","Jailer (2023)","Bigil (2019)","Mersal (2017)","Theri (2016)",
    "Pariyerum Perumal (2018)","Subramaniapuram (2008)","Anniyan (2005)","Ghajini (2005)","Singam (2010)",
    // E
    "Kaadhal Kondein (2003)","Pudhupettai (2006)","7aum Arivu (2011)","Iruvar (1997)","Anbe Sivam (2003)",
    "Kandukondain Kandukondain (2000)","Sethu (1999)","Naan Kadavul (2009)","Visaranai (2015)","Ratsasan (2018)",
    // F
    "Naanum Rowdy Dhaan (2015)","OK Kanmani (2015)","Soodhu Kavvum (2013)","Jigarthanda (2014)","Mandela (2021)",
    "Paruthiveeran (2007)","Polladhavan (2007)","Mankatha (2011)","Thupparivaalan (2017)","Doctor (2021)",
    // G
    "Leo (2023)","Beast (2022)","Sarkar (2018)","Petta (2019)","Valimai (2022)",
    "Maanadu (2021)","NGK (2019)","Aaranya Kaandam (2011)","Maamannan (2023)","Viduthalai (2023)",
    // H
    "Amaran (2024)","Raayan (2024)","Vettaiyan (2024)","Hey Sinamika (2022)","Thunivu (2023)",
    "Thuppakki (2012)","Kaththi (2014)","Vivegam (2017)","Bigil (2019)","Maanagaram (2017)",
    // I
    "Sivakasi (2005)","Sachein (2005)","Villu (2009)","Billa (2007)","Puli (2015)",
    "Spyder (2017)","Sketch (2018)","Saamy 2 (2018)","Darbar (2020)","Nerkonda Paarvai (2019)",
    // J
    "Kolamaavu Kokila (2018)","Pattas (2020)","Sandakozhi 2 (2018)","Namma Veettu Pillai (2019)","Enga Veetu Mapillai (2019)",
    "Bharat Ane Nenu (Tamil dub)","Sura (2010)","Kuselan (2008)","Bheema (2008)","Kanthaswamy (2009)"
  ],

  directors: [
    // A
    "Mani Ratnam","Shankar","K. Balachander","Bharathiraja","Balu Mahendra",
    "Vetrimaaran","Bala","Selvaraghavan","S.S. Rajamouli","Lokesh Kanagaraj",
    // B
    "Pa. Ranjith","Gautham Vasudev Menon","Karthik Subbaraj","Mari Selvaraj","Ram",
    "Seenu Ramasamy","Raju Murugan","Suseenthiran","K. Viswanath","A.R. Murugadoss",
    // C
    "Atlee","K.V. Anand","Vijay Milton","Mohan Raja","A.L. Vijay",
    "H. Vinoth","Prabhu Solomon","Lingusamy","Chimbu Deven","Siva",
    // D
    "Vasanthabalan","Thangar Bachan","N. Linguswamy","Sundar C","Boopathy Pandian",
    "Nelson Dilipkumar","Adhik Ravichandran","Anand Shankar","Bramma","Venkat Prabhu",
    // E
    "Radha Mohan","S.U. Arun Kumar","Mysskin","Nalan Kumarasamy","Elred Kumar",
    "Vijay Chandar","C.V. Kumar","Rathna Kumar","Arunraja Kamaraj","Vignesh Shivan",
    // F
    "Pandiraj","M. Rajesh","Velraj","R.S. Durai Senthilkumar","Santhosh P. Jayakumar",
    "Goutham Menon (asst era)","R. Ajay Gnanamuthu","Tharun Bhascker (Tamil)","Pari Elango","Elan",
    // G
    "S.J. Suryah (dir)","Hari","Ravi Kumar","Saran","R. Kannan",
    "Geetha Krishna","Shankar Dayal","Ramana Madhesh","T. Rajendran","Durai",
    // H
    "Mohan G","Sundar (dir)","Arunachalam (dir)","Deeraj Vaidy","Manoj Beedha",
    "Badri Venkatesh","Murugesan (dir)","Thirukumaran","Rajesh M","Ravi Mohan",
    // I
    "Minor director 1","Minor director 2","Minor director 3","Minor director 4","Minor director 5",
    "Minor director 6","Minor director 7","Minor director 8","Minor director 9","Minor director 10",
    // J
    "Minor director 11","Minor director 12","Minor director 13","Minor director 14","Minor director 15",
    "Minor director 16","Minor director 17","Minor director 18","Minor director 19","Minor director 20"
  ],

  songs: [
    // A
    "Roja Janeman – Roja (1992)","Chinna Chinna Aasai – Roja (1992)","Kadhal Rojave – Roja (1992)",
    "Poongatru Thirumbuma – Mouna Ragam (1986)","Snehithane – Alaipayuthey (2000)",
    "Hosanna – Vinnaithaandi Varuvaayaa (2010)","Idhazhin Oram – 96 (2018)","Mudhal Nee Mudivum Nee – 96 (2018)",
    "Enjoy Enjaami – Independent Single (2021)","Kannaana Kanney – Viswasam (2019)",
    // B
    "Muqabala Muqabala – Kadhalan (1994)","Ennai Konjam – Kaakha Kaakha (2003)","Hamma Hamma – Bombay (1995)",
    "Uyire – Bombay (1995)","Vaathi Coming – Master (2021)","Rowdy Baby – Maari 2 (2018)",
    "Pathala Pathala – Vikram (2022)","Kaavaalaa – Jailer (2023)","Nenjukkul Peidhidum – Vaaranam Aayiram (2008)",
    "Mounam Pesiyadhe – Mouna Ragam (1986)",
    // C
    "Kilimanjaro – Enthiran (2010)","Singappenney – Bigil (2019)","Aalaporan Tamizhan – Mersal (2017)",
    "Marana Mass – Petta (2019)","Adiye – Maryan (2013)","Rekka – Remo (2016)",
    "Karuppu Vellai – Sarpatta Parambarai (2021)","Pogadhey – Soorarai Pottru (2020)",
    "Thalli Pogathey – AYNGMD (2016)","Kadhal Sadugudu – Alaipayuthey (2000)",
    // D
    "Jailer Kuthu – Jailer (2023)","Petta Rap – Petta (2019)","Verithanam – Bigil (2019)",
    "Danga Maari Oodhari – Theri (2016)","Nee Sirindhaal – Viswasam (2019)",
    "Oru Maalai – Ghajini (2005)","Kaadhal Kondein – Kadhal Kondein (2003)",
    "Vellai Pookal – Kannathil Muthamittal (2002)","Unakenna Venum Sollu – Minnale (2001)","Swasa Kaatre – Indira (1995)",
    // E
    "Kaa Kaa – 7aum Arivu (2011)","Na Ready – Thunivu (2023)","Mazalai Mazalai – Ponniyin Selvan I (2022)",
    "Kannamoochi Yenada – Kandukondain (2000)","Voda Voda – Mayakkam Enna (2011)",
    "Hey Gayle – Bigil (2019)","Love Theme – Master (2021)","Innum Konjam Neram – Maryan (2013)",
    "Uyirin Uyire – Kaakha Kaakha (2003)","Aananda Raagam – Anbe Sivam (2003)",
    // F
    "Mannipaaya – VTV (2010)","Omana Penne – VTV (2010)","Boom Boom – Enthiran (2010)",
    "Irumbile Oru Irudham – Enthiran (2010)","Lailaa O Lailaa – Remo (2016)",
    "Kaadhirae – Remo (2016)","Hey Sinamika – Hey Sinamika (2022)","Maanadu Thiranthathu – Maanadu (2021)",
    "Mazhai Kuruvi – CCV (2018)","Oru Naalil – Ponniyin Selvan I (2022)",
    // G
    "Kattu Moosiyo – KKK (2020)","Poo – Poo (2009)","Idharkuthane Aasaipattai – IAAB (2013)",
    "Naana Thaana – Thaanaa Serndha Koottam (2018)","Vaadi Vaadi – Saamy (2003)",
    "En Anbe En Anbe – Mynaa (2010)","Suttum Vizhi – Ghajini (2005)",
    "Ennodu Nee Irundhaal – I (2015)","Nenjukkul Peidhidum B-side","Kaatteri Mogam – Raavanan (2010)",
    // H
    "Rekka Rekka – Sivakasi (2005)","Udhungada Sangu – VIP (2014)","Manmadha Rasa – Manmadhan (2004)",
    "Netru Illatha Matram – Pudhupettai (2006)","Keladi Kanmani – Keladi Kanmani (1990)",
    "Balle Balle – Vikram (2022)","Nee Yaarumille – Vikram (2022)","Hukum – Jailer (2023)",
    "Vennila Vennilave – Minnale (2001)","Antha Naal – Maryan (2013)",
    // I
    "Poo Poo Poo – Rajinimurugan (2016)","Un Mela Oru Kannu – Saahasam (2016)",
    "Maruvaarthai Pesadhey – ENPT (2019)","Idhayam – Theri (2016)",
    "Kutti Story – Master (2021)","Inaindha Kaigal song","B-side – Puli (2015)",
    "B-side – Beast (2022)","B-side – Darbar (2020)","B-side – Sketch (2018)",
    // J
    "Generic item song 1","Generic item song 2","Remix track – Villu (2009)",
    "Remix track – Silambattam","Album filler 1","Album filler 2",
    "Album filler 3","Album filler 4","Album filler 5","Album filler 6"
  ],

  comedians: [
    // A
    "Vadivelu","Vivekh","Goundamani","Senthil","Nagesh",
    "Cho Ramaswamy","N.S. Krishnan","Yogi Babu","Soori","Santhanam",
    // B
    "Robo Shankar","Kovai Sarala","Manobala","Singamuthu","Thambi Ramaiah",
    "S.V. Shekar","Charle","Delhi Ganesh","Pyramid Natarajan","RJ Balaji",
    // C
    "Karunakaran","Pugazh","Ramesh Thilak","Ma Ka Pa Anand","Daniel Annie Pope",
    "Mime Gopi","Munishkanth","Bala Saravanan","Redin Kingsley","Karthik Kumar",
    // D
    "Mottai Rajendran","Anandaraj","Radharavi","Loose Mohan","Vennira Aadai Moorthy",
    "Thengai Srinivasan","Pandiarajan","Kaka Radhakrishnan","Sathish","Vivek Prasanna",
    // E
    "Bose Venkat","Lollu Sabha Maran","Lollu Sabha Jeeva","Powerstar Srinivasan","Nellai Saravanan",
    "Chinni Jayanth","Thavakalai","Suruli Rajan","Major Sundarrajan","T.S. Muthaiah",
    // F
    "Murugesan","Balachandran","Nalla Perumal","Vickram","Kella Ravi",
    "Swaminathan","Manivannan","Ramarajan","Venniradai Moorthy","Vidyullekha Raman",
    // G
    "Ganthimathi","Ilavarasu","Koundamani","Praveen Kumar","Generic comedian A",
    "Generic comedian B","Generic comedian C","Generic comedian D","Generic comedian E","Generic comedian F",
    // H
    "Minor comedian 1","Minor comedian 2","Minor comedian 3","Minor comedian 4","Minor comedian 5",
    "Minor comedian 6","Minor comedian 7","Minor comedian 8","Minor comedian 9","Minor comedian 10",
    // I
    "Minor comedian 11","Minor comedian 12","Minor comedian 13","Minor comedian 14","Minor comedian 15",
    "Minor comedian 16","Minor comedian 17","Minor comedian 18","Minor comedian 19","Minor comedian 20",
    // J
    "Minor comedian 21","Minor comedian 22","Minor comedian 23","Minor comedian 24","Minor comedian 25",
    "Minor comedian 26","Minor comedian 27","Minor comedian 28","Minor comedian 29","Minor comedian 30"
  ],

  music_directors: [
    // A
    "A.R. Rahman","Ilaiyaraaja","M.S. Viswanathan","K.V. Mahadevan","Bharathwaj",
    "Yuvan Shankar Raja","Harris Jayaraj","Anirudh Ravichander","D. Imman","G.V. Prakash Kumar",
    // B
    "Santhosh Narayanan","Vidyasagar","S.A. Rajkumar","Gangai Amaran","Karthik Raja",
    "James Vasanthan","Ghibran","Sam C.S.","Leon James","Sean Roldan",
    // C
    "Justin Prabhakaran","Govind Vasantha","Hesham Abdul Wahab","Hiphop Tamizha Adhi","Deva",
    "Srikanth Deva","Achu Rajamani","Mark K. Robin","Vivek Siva","Mervin Solomon",
    // D
    "Dharan Kumar","Nivas K. Prasanna","Thaman S.","Radhan","Sai Abhyankkar",
    "Joshua Sridhar","T.V. Rathnam","C. Rajamani","Sirpi","Devi Sri Prasad",
    // E
    "Haricharan","Karthik (singer)","Saindhavi","Benny Dayal","Sid Sriram",
    "Naresh Iyer","Gaana Balachandar","Uma Ramanan","Anuradha Sriram","Swetha Mohan",
    // F
    "Chinmayi","Ranjit Jesudas","Shweta Mohan","Vani Jayaram","P. Leela",
    "K.J.Yesudas","K.S.Chithra","S.Janaki","P.Susheela","T.M. Sounderrajan",
    // G
    "Vijay Yesudas","Anand Aravindakshan","Sujatha","Mano","P.B. Srinivas",
    "Kousalya","Swarnalatha","Malaysia Vasudevan","Vandana Srinivasan","Sirkazhi Govindarajan",
    // H
    "Kavitha Krishnamurthy","Nithyasree Mahadevan","Bombay Jayashri","T.V. Gopalkrishnan","P. Unnikrishnan",
    "Unni Krishnan","Uma Ramanan B","Sathyaprakash","Mahalakshmi Iyer","S.P.Balasubramaniam",
    // I
    "Minor music dir 1","Minor music dir 2","Minor music dir 3","Minor music dir 4","Minor music dir 5",
    "Minor music dir 6","Minor music dir 7","Minor music dir 8","Minor music dir 9","Minor music dir 10",
    // J
    "Minor music dir 11","Minor music dir 12","Minor music dir 13","Minor music dir 14","Minor music dir 15",
    "Minor music dir 16","Minor music dir 17","Minor music dir 18","Minor music dir 19","Minor music dir 20"
  ],

  characters: [
    // A
    "Velu Naicker – Nayakan (1987)","Baasha – Baashha (1995)","Chitti – Enthiran (2010)",
    "Padayappa – Padayappa (1999)","Prabu – Thalapathi (1991)",
    "Sagayam – Thevar Magan (1992)","Mahi – Soorarai Pottru (2020)","JD – Master (2021)",
    "Rolex – Vikram (2022)","Karnan – Karnan (2021)",
    // B
    "Sivasaami – Asuran (2019)","Ghajini – Ghajini (2005)","Anniyan – Anniyan (2005)",
    "Raghavan – Kaakha Kaakha (2003)","Shanmughan – Aadukalam (2011)",
    "Dilli – Kaithi (2019)","Vedha – Vikram Vedha (2017)","Anbuchelvan – Soodhu Kavvum (2013)",
    "Singam – Singam (2010)","Neelambari – Padayappa (1999)",
    // C
    "Muthu – Muthu (1995)","Kabali – Kabali (2016)","Maasilamani – Annamalai (1992)",
    "Anthony Raj – Jai Bhim (2021)","Marimuthu – Pariyerum Perumal (2018)",
    "Arulmozhivarman – Ponniyin Selvan (2022)","Kattappa – Baahubali (2015)","Sivagami – Baahubali (2015)",
    "Leo – Leo (2023)","Nagavalli – Chandramukhi (2005)",
    // D
    "Mandela – Mandela (2021)","Muneeshwaran – Kanchana (2011)","Appayya – Annaathe (2021)",
    "Muthuvel Pandian – Jailer (2023)","Adhi – Viswasam (2019)",
    "Arjun – Theri (2016)","Raghuvaran – Mersal (2017)","Andre – Petta (2019)",
    "Prabha – Vikram Vedha (2017)","Selva – Paruthiveeran (2007)",
    // E
    "Muthupandi – Subramaniapuram (2008)","Yogi – Naanum Rowdy Dhaan (2015)",
    "Maayavan – Super Deluxe (2019)","Michael – Super Deluxe (2019)","Leela – Super Deluxe (2019)",
    "Arputham – Super Deluxe (2019)","Kumaran – Vada Chennai (2018)","Bose – D16 (2016)",
    "Muni – Muni (2007)","Appukutty – Soodhu Kavvum (2013)",
    // F
    "Sethupathi – Sethupathi (2016)","Appu – Apoorva Sagodharargal (1989)","Thamizh – Thamizh (2002)",
    "Saravanan – Chandramukhi (2005)","Rangan – Thalapathi (1991)",
    "Saroja – Paruthiveeran (2007)","Durai – Asuran (2019)","Kumari – Paruthiveeran (2007)",
    "Kanmani – OK Kanmani (2015)","Adhitya – OK Kanmani (2015)",
    // G
    "Vandiyathevan – Ponniyin Selvan (2022)","Kundhavai – Ponniyin Selvan (2022)",
    "Nandini – Ponniyin Selvan (2022)","Karthik – VTV (2010)","Pooja – VTV (2010)",
    "Kovaiselvam – Chandramukhi (2005)","Mahendra Baahubali – Baahubali (2015)","Shankar – Gentleman (1993)",
    "Murugan – Kadhalan (1994)","Aryan – 7aum Arivu (2011)",
    // H
    "Kumaresan – Kabali (2016)","Selvam – Pariyerum Perumal (2018)","Amar – Vikram (2022)",
    "Vikram (char) – Vikram (2022)","Maamannan – Maamannan (2023)",
    "Sethupathi – Vikram (2022)","Durai – Viduthalai (2023)","Maha – Amaran (2024)",
    "Jessie – VTV (2010)","Udhaya Maha Devi – Ponniyin Selvan (2022)",
    // I
    "Minor char 1","Minor char 2","Minor char 3","Minor char 4","Minor char 5",
    "Minor char 6","Minor char 7","Minor char 8","Minor char 9","Minor char 10",
    // J
    "Minor char 11","Minor char 12","Minor char 13","Minor char 14","Minor char 15",
    "Minor char 16","Minor char 17","Minor char 18","Minor char 19","Minor char 20"
  ],

  dialogues: [
    // A
    "Naan oru thadavai sonna nooru thadavai sonna maadiri – Baashha (1995)",
    "Velu Naicker intro speech – Nayakan (1987)","Thevar Magan oath scene – Thevar Magan (1992)",
    "Enthiran logic explanation – Enthiran (2010)","Anbe Sivam philosophy dialogue – Anbe Sivam (2003)",
    "Mersal doctor GST speech – Mersal (2017)","Soorarai Pottru dream speech – Soorarai Pottru (2020)",
    "96 nostalgia monologue – 96 (2018)","Jai Bhim justice speech – Jai Bhim (2021)","Kutty Story monologue – Master (2021)",
    // B
    "Puli urumu, mazhai peyum – Baashha (1995)","Evanda nee? Naan Vikram – Vikram (2022)",
    "Neruppu da – Kaala (2018)","Vikram Vedha kaadhai padichu – Vikram Vedha (2017)",
    "Super Deluxe identity reveal – Super Deluxe (2019)","Karnan war cry – Karnan (2021)",
    "Asuran final confrontation – Asuran (2019)","Kabali dignity speech – Kabali (2016)",
    "7aum Arivu Tamil pride speech – 7aum Arivu (2011)","Indian corruption monologue – Indian (1996)",
    // C
    "Jailer entry dialogue – Jailer (2023)","Leo transformation dialogue – Leo (2023)",
    "Sarkar public servant monologue – Sarkar (2018)","Dasavathaaram ten avatars intro – Dasavathaaram (2008)",
    "Vikram flashback reveal – Vikram (2022)","Ponniyin Selvan war speech – Ponniyin Selvan (2022)",
    "Pariyerum Perumal ending monologue – Pariyerum Perumal (2018)","Sarpatta Parambarai climax – Sarpatta Parambarai (2021)",
    "Kaala slum speech – Kaala (2018)","Bigil women's football finale – Bigil (2019)",
    // D
    "Theri father-daughter emotion – Theri (2016)","Kaithi no phone rule – Kaithi (2019)",
    "Vada Chennai history lesson – Vada Chennai (2018)","Roja love in captivity – Roja (1992)",
    "Bombay communal peace message – Bombay (1995)","Alaipayuthey reconciliation scene – Alaipayuthey (2000)",
    "VTV airport promise – VTV (2010)","Maryan island survival dialogue – Maryan (2013)",
    "Naan solluven, neenga ketpeenga – Padayappa (1999)","Polladhavan bike intro – Polladhavan (2007)",
    // E
    "Soodhu Kavvum kidnap logic – Soodhu Kavvum (2013)","Mankatha betrayal confrontation – Mankatha (2011)",
    "Ghajini memory revenge – Ghajini (2005)","Doctor organ racket expose – Doctor (2021)",
    "96 final scene – 96 (2018)","MMKR intro self-introduction – MMKR (1990)",
    "Guna obsession monologue – Guna (1991)","Mouna Ragam breakup argument – Mouna Ragam (1986)",
    "Sethu madness speech – Sethu (1999)","Pithamagan graveyard monologue – Pithamagan (2003)",
    // F
    "Maamannan dignity speech – Maamannan (2023)","Viduthalai confrontation speech – Viduthalai (2023)",
    "Paruthi Veeran love confession – Paruthiveeran (2007)","Kadhal Kondein breakdown scene – Kadhal Kondein (2003)",
    "Thupparivaalan logic – Thupparivaalan (2017)","NGK anger speech – NGK (2019)",
    "Aaranya Kaandam final – Aaranya Kaandam (2011)","Visaranai torture scene – Visaranai (2015)",
    "Thalapathi loyalty dialogue – Thalapathi (1991)","Iruvar friendship oath – Iruvar (1997)",
    // G
    "Kannathil Muthamittal truth scene – Kannathil Muthamittal (2002)","Naan Kadavul divine rage – Naan Kadavul (2009)",
    "Thala Ajith entry speech – Mankatha (2011)","Kaakha Kaakha climax dialogue – Kaakha Kaakha (2003)",
    "Ponniyin Selvan II climax – Ponniyin Selvan II (2023)","Vettaiyan cop philosophy – Vettaiyan (2024)",
    "Amaran sacrifice monologue – Amaran (2024)","Raayan brother bond speech – Raayan (2024)",
    "Subramaniapuram friendship vow – Subramaniapuram (2008)","Jigarthanda villain introduction – Jigarthanda (2014)",
    // H
    "24 time travel explanation – 24 (2016)","Vivegam patriotism speech – Vivegam (2017)",
    "Vikram Vedha final choice – Vikram Vedha (2017)","Nanban friendship speech – Nanban (2012)",
    "Ratsasan serial killer reveal – Ratsasan (2018)","Sulthan father-son – Sulthan (2021)",
    "Apoorva Sagodharargal comedy climax","Valimai chase bike speech – Valimai (2022)",
    "NGK final confrontation","Generic villain speech 1",
    // I
    "Generic hero speech 1","Generic love dialogue 1","Generic comedy dialogue 1",
    "Generic action dialogue 1","Generic sentiment speech 1","Generic climax speech 1",
    "Generic villain intro 1","Generic friend speech 1","Generic mother sentiment","Generic father sentiment",
    // J
    "Minor dialogue 1","Minor dialogue 2","Minor dialogue 3","Minor dialogue 4","Minor dialogue 5",
    "Minor dialogue 6","Minor dialogue 7","Minor dialogue 8","Minor dialogue 9","Minor dialogue 10"
  ]
};

// ─────────────────────────────────────────────
// BUILD CANONICAL RANK MAP
// canonicalRankMap[cat][item] = { grade, gradeRank, absoluteRank }
// ─────────────────────────────────────────────
const GRADES = 'ABCDEFGHIJ'.split('');
const canonicalRankMap = {};
Object.keys(CANONICAL).forEach(cat => {
  canonicalRankMap[cat] = {};
  CANONICAL[cat].forEach((item, idx) => {
    canonicalRankMap[cat][item] = {
      grade:        GRADES[Math.floor(idx / 10)] || 'J',
      gradeRank:    (idx % 10) + 1,
      absoluteRank: idx + 1
    };
  });
});

// ─────────────────────────────────────────────
// DAILY CHALLENGE — deterministic by day of year
// Picks a category and 10 items from top 30 (groups A/B/C)
// ─────────────────────────────────────────────
function getDailyChallenge() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const day   = Math.floor((now - start) / 86400000);
  const cats  = Object.keys(CANONICAL);
  const cat   = cats[day % cats.length];
  // Pick from top 30
  const pool  = CANONICAL[cat].slice(0, 30);
  // Deterministic shuffle (seeded by day)
  const seeded = pool
    .map((item, i) => ({ item, sort: ((day * 1301 + i * 97) % 997) }))
    .sort((a, b) => a.sort - b.sort)
    .slice(0, 10)
    .map(x => x.item);
  return { cat, catLabel: CATS.find(c=>c.id===cat)?.label || cat, items: seeded };
}

// ─────────────────────────────────────────────
// DAILY CHALLENGE SCORING
// Compares user ranking to canonical order of those 10 items.
// Correct order = items sorted by absoluteRank ascending.
// Points per item = max(0, 10 - |userPos - correctPos|)
// Max = 100 pts total
// ─────────────────────────────────────────────
function scoreDailyRanking(cat, items, userRanking) {
  const sorted = [...items].sort((a, b) => {
    const ra = canonicalRankMap[cat]?.[a]?.absoluteRank ?? 999;
    const rb = canonicalRankMap[cat]?.[b]?.absoluteRank ?? 999;
    return ra - rb;
  });
  const correctPosition = {};
  sorted.forEach((item, i) => { correctPosition[item] = i + 1; });

  let total = 0;
  const breakdown = [];
  userRanking.forEach((item, i) => {
    if(!item) return;
    const userPos    = i + 1;
    const correctPos = correctPosition[item] ?? userPos;
    const diff       = Math.abs(userPos - correctPos);
    const pts        = Math.max(0, 10 - diff);
    const info       = canonicalRankMap[cat]?.[item] || { grade:'?', gradeRank:'?' };
    total += pts;
    breakdown.push({ item, userPos, correctPos, diff, pts, grade: info.grade, gradeRank: info.gradeRank });
  });
  return { total, max: 100, breakdown, correctOrder: sorted };
}

// ─────────────────────────────────────────────
// CATS list
// ─────────────────────────────────────────────
const CATS = [
  {id:'actors',label:'Actors'},{id:'actresses',label:'Actresses'},
  {id:'movies',label:'Movies'},{id:'directors',label:'Directors'},
  {id:'songs',label:'Songs'},{id:'comedians',label:'Comedians'},
  {id:'music_directors',label:'Music & Voice'},
  {id:'characters',label:'Characters'},{id:'dialogues',label:'Dialogues'}
];

// ─────────────────────────────────────────────
// IN-MEMORY ROOMS
// ─────────────────────────────────────────────
const rooms = {};
const shuf = a => { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=0|Math.random()*(i+1);[b[i],b[j]]=[b[j],b[i]];} return b; };
const pick10 = cat => shuf([...CANONICAL[cat]]).slice(0,10);
const rndCode = () => { const c='ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({length:4},()=>c[0|Math.random()*c.length]).join(''); };
const roomOf  = sid => Object.values(rooms).find(r=>r.players.some(p=>p.socketId===sid));
const playerIn = (room,sid) => room.players.find(p=>p.socketId===sid);
const roomPublic = room => ({
  code:room.code, hostId:room.hostId,
  players:room.players.map(p=>({id:p.id,name:p.name,isHost:p.id===room.hostId})),
  settings:room.settings, state:room.state
});

// ─────────────────────────────────────────────
// SOCKETS
// ─────────────────────────────────────────────
io.on('connection', socket => {

  socket.on('getDailyChallenge', (_, cb) => cb(getDailyChallenge()));

  socket.on('submitDailyChallenge', ({cat, items, userRanking}, cb) => {
    cb(scoreDailyRanking(cat, items, userRanking));
  });

  socket.on('createRoom', ({name}, cb) => {
    const code = rndCode(), playerId = socket.id;
    const room = {
      code, hostId:playerId,
      players:[{id:playerId,name,socketId:socket.id}],
      settings:{rounds:5,timePerRound:60,selectedCats:['actors','movies','songs']},
      state:'lobby', round:0, cat:'', items:[], usedCats:[],
      rankings:{}, scores:{[playerId]:0}, submitted:new Set(),
      timerRef:null, revealOrder:[], revealIdx:0, votes:{}
    };
    rooms[code] = room;
    socket.join(code);
    cb({ok:true,code,playerId,room:roomPublic(room)});
    io.to(code).emit('roomUpdate',roomPublic(room));
  });

  socket.on('joinRoom', ({name,code},cb) => {
    const room = rooms[code.toUpperCase()];
    if(!room)              return cb({ok:false,error:'Room not found'});
    if(room.state!=='lobby') return cb({ok:false,error:'Game already started'});
    if(room.players.length>=10) return cb({ok:false,error:'Room full (max 10)'});
    const playerId=socket.id;
    room.players.push({id:playerId,name,socketId:socket.id});
    room.scores[playerId]=0;
    socket.join(code.toUpperCase());
    cb({ok:true,code:room.code,playerId,room:roomPublic(room)});
    io.to(room.code).emit('roomUpdate',roomPublic(room));
    io.to(room.code).emit('chat',{type:'system',event:true,text:`${name} joined!`});
  });

  socket.on('updateSettings', ({rounds,timePerRound,selectedCats}) => {
    const room=roomOf(socket.id);
    if(!room||room.hostId!==socket.id) return;
    room.settings={rounds,timePerRound,selectedCats};
    io.to(room.code).emit('roomUpdate',roomPublic(room));
  });

  socket.on('startGame', () => {
    const room=roomOf(socket.id);
    if(!room||room.hostId!==socket.id) return;
    if(room.players.length<2) return socket.emit('error','Need at least 2 players');
    room.round=0; room.usedCats=[];
    room.scores={}; room.players.forEach(p=>room.scores[p.id]=0);
    beginNextRound(room);
  });

  socket.on('submitRanking', ranking => {
    const room=roomOf(socket.id);
    if(!room||room.state!=='ranking') return;
    const player=playerIn(room,socket.id);
    if(!player||room.submitted.has(player.id)) return;
    room.rankings[player.id]=ranking;
    room.submitted.add(player.id);
    io.to(room.code).emit('playerSubmitted',{playerId:player.id,name:player.name});
    io.to(room.code).emit('chat',{type:'system',event:true,text:`✓ ${player.name} submitted!`});
    if(room.submitted.size>=room.players.length){clearInterval(room.timerRef);startReveal(room);}
  });

  socket.on('submitVote', ({targetId,score}) => {
    const room=roomOf(socket.id);
    if(!room||room.state!=='results') return;
    const voter=playerIn(room,socket.id);
    if(!voter||voter.id===targetId) return;
    if(!room.votes[targetId]) room.votes[targetId]={};
    if(room.votes[targetId][voter.id]) return;
    room.votes[targetId][voter.id]=score;
    room.scores[targetId]=(room.scores[targetId]||0)+score;
    io.to(room.code).emit('voteUpdate',{targetId,voterId:voter.id,voterName:voter.name});
    const expected=room.players.filter(p=>p.id!==targetId).length;
    if(Object.keys(room.votes[targetId]).length>=expected) setTimeout(()=>advanceReveal(room),1200);
  });

  socket.on('chat', text => {
    const room=roomOf(socket.id); if(!room) return;
    const player=playerIn(room,socket.id); if(!player) return;
    io.to(room.code).emit('chat',{type:'chat',senderId:player.id,sender:player.name,text});
  });

  socket.on('disconnect', () => {
    const room=roomOf(socket.id); if(!room) return;
    const player=playerIn(room,socket.id); if(!player) return;
    room.players=room.players.filter(p=>p.socketId!==socket.id);
    io.to(room.code).emit('chat',{type:'system',event:true,text:`${player.name} left.`});
    if(room.players.length===0){clearInterval(room.timerRef);delete rooms[room.code];return;}
    if(room.hostId===player.id){
      room.hostId=room.players[0].id;
      io.to(room.code).emit('chat',{type:'system',event:true,text:`${room.players[0].name} is now host.`});
    }
    io.to(room.code).emit('roomUpdate',roomPublic(room));
    if(room.state==='ranking'&&room.submitted.size>=room.players.length&&room.players.length>0){
      clearInterval(room.timerRef);startReveal(room);
    }
  });
});

// ─────────────────────────────────────────────
// GAME FLOW
// ─────────────────────────────────────────────
function beginNextRound(room){
  room.round++;
  if(room.round>room.settings.rounds) return showLeaderboard(room);
  const {selectedCats}=room.settings;
  const av=selectedCats.filter(c=>!room.usedCats.includes(c));
  const pool=av.length?av:selectedCats;
  room.cat=pool[0|Math.random()*pool.length];
  room.usedCats.push(room.cat);
  room.items=pick10(room.cat);           // SAME 10 for all players
  room.rankings={}; room.submitted=new Set();
  room.votes={}; room.revealOrder=[]; room.revealIdx=0;
  room.state='ranking';
  const lbl=CATS.find(c=>c.id===room.cat)?.label||room.cat;
  io.to(room.code).emit('roundStart',{
    round:room.round, totalRounds:room.settings.rounds,
    cat:room.cat, catLabel:lbl,
    items:room.items,
    timePerRound:room.settings.timePerRound
  });
  let timeLeft=room.settings.timePerRound;
  io.to(room.code).emit('timerTick',timeLeft);
  room.timerRef=setInterval(()=>{
    timeLeft--;
    io.to(room.code).emit('timerTick',timeLeft);
    if(timeLeft<=0){
      clearInterval(room.timerRef);
      room.players.forEach(p=>{
        if(!room.submitted.has(p.id)){
          room.rankings[p.id]=[...room.items];
          room.submitted.add(p.id);
          io.to(room.code).emit('playerSubmitted',{playerId:p.id,name:p.name,auto:true});
        }
      });
      startReveal(room);
    }
  },1000);
}

function startReveal(room){
  room.state='results';
  room.revealOrder=shuf([...room.players]).map(p=>p.id);
  room.revealIdx=0;
  showSlot(room);
}

function showSlot(room){
  const targetId=room.revealOrder[room.revealIdx];
  const target=room.players.find(p=>p.id===targetId);
  io.to(room.code).emit('revealSlot',{
    targetId, targetName:target?.name||'?',
    ranking:room.rankings[targetId]||[],
    slotIndex:room.revealIdx, totalSlots:room.revealOrder.length,
    round:room.round, totalRounds:room.settings.rounds,
    cat:room.cat, catLabel:CATS.find(c=>c.id===room.cat)?.label||room.cat
  });
}

function advanceReveal(room){
  room.revealIdx++;
  if(room.revealIdx>=room.revealOrder.length){
    io.to(room.code).emit('roundScores',{scores:room.scores,players:room.players.map(p=>({id:p.id,name:p.name}))});
    setTimeout(()=>beginNextRound(room),5000);
  } else showSlot(room);
}

function showLeaderboard(room){
  room.state='leaderboard';
  io.to(room.code).emit('gameOver',{scores:room.scores,players:room.players.map(p=>({id:p.id,name:p.name})),rounds:room.settings.rounds});
}

const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log(`KollyMaja on port ${PORT}`));
