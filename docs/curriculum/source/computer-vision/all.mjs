import { mod, proj, lvl } from '../_h.mjs';

const T = ['python', 'jupyterlab'];

export default {
  index: {
    introduction: [
      'Computer vision teaches programs to read images and video: to measure a part on a belt, count people at a gate, find a tumour in a scan or read a number plate. It joins classical image processing, geometry and deep learning.',
      'You start with an image as a grid of numbers and finish with a detector, a segmentation model and a vision application running on a small device. Every lesson uses synthetic images that the code makes itself, so nothing must be downloaded to follow the first levels.',
    ],
    whoFor: 'Programmers, engineering students and technicians who want to build systems that see, and data scientists who want to move from tables to images.',
    prerequisites: 'Basic Python. Linear algebra is taught as needed, and you only need to be comfortable with multiplication of numbers in rows and columns.',
    start: 'Begin with "An image is a table of numbers". If you already use OpenCV, take the placement check.',
    equipment: 'A computer with 16 GB of memory is comfortable; 8 GB works for the first four levels. A graphics card helps with training in the last levels, and free notebook services can replace it. Python, OpenCV and PyTorch are free.',
    careers: [
      { title: 'Computer vision engineer', stage: 'entry', does: 'Builds and tests image processing and detection pipelines for products such as inspection, retail or mapping. Reachable after the Advanced level and a project portfolio.', skills: ['OpenCV', 'Python', 'CNN training', 'Evaluation metrics'], tools: ['python', 'jupyterlab'], interview: ['Explain IoU and how non-maximum suppression uses it.', 'How would you find out why a detector misses small objects?'] },
      { title: 'Imaging software developer', stage: 'entry', does: 'Writes software that reads, corrects and measures images from cameras and scanners, often in industry or medicine. Reachable after the Intermediate level.', skills: ['Image processing', 'Calibration', 'Testing', 'Python or C++'], tools: ['python'], interview: ['How do you turn pixels into millimetres?', 'What can go wrong with a fixed threshold in changing light?'] },
      { title: 'Perception engineer', stage: 'middle', does: 'Combines cameras and other sensors so that robots and vehicles understand their surroundings. Reachable with the Expert level and practice.', skills: ['Tracking', 'Depth and geometry', 'Edge deployment', 'Sensor data'], tools: ['python'], interview: ['How does stereo vision give distance and where does it fail?', 'How do you decide between a heavy model and a fast one?'] },
    ],
    career: {
      overview: 'Employers in manufacturing, medicine, agriculture, retail and mobility hire for vision. No certification is listed for this field, because work samples count more here: a pipeline with measured results, a detector with an honest error analysis and a deployed demo. Many roles also need domain knowledge, such as medical imaging rules or factory safety.',
      entryRoutes: ['Build three projects with measured results and publish them', 'Join a quality or inspection team in a factory and automate a check with a camera', 'Contribute examples or fixes to an open-source vision library', 'Work as a data engineer or annotator and move toward model work'],
      portfolio: ['A classical inspection pipeline with measurement in millimetres', 'A detector or segmentation model with error analysis', 'A deployed application with measured speed on a small device'],
      certifications: [],
    },
    readiness: ['I can read, change and save an image as an array', 'I can threshold, filter and measure objects in an image', 'I can compute IoU, precision, recall and Dice by hand', 'I can train and evaluate a small classifier without leaking test data', 'I can explain how a pixel position relates to a position in the world', 'I can measure the speed of a model on a given device', 'I can state privacy and bias risks of a vision system'],
    specializations: ['Industrial inspection', 'Medical imaging', 'Autonomous systems and robotics', 'Generative image models'],
  },
  levels: [
    lvl('You can see an image as numbers, change colour and brightness with code, and prepare a small labelled data set.', [
      mod('image-as-numbers', 'An image is a table of numbers', 'Every vision method starts from the fact that a picture is an array, so cropping, flipping and measuring are array operations.',
        ['Describe a grey and a colour image as arrays', 'Compute the memory of an image from its size', 'Crop and flip with array indexing'],
        { 'Pixel': 'One value, or one set of channel values, at a position in the image.', 'Channel': 'One layer of colour, such as red, green or blue.', 'Resolution': 'The number of pixels in width and height.' },
        [['Rows, columns, channels', 'A grey image of 480 rows and 640 columns is an array of shape (480, 640). A colour image adds a third axis for the channels, usually three. Each value is often an 8-bit integer from 0 for black to 255 for white. The memory is rows x columns x channels bytes, so a colour image of 640 x 480 takes 921,600 bytes before compression.'],
         ['Cropping and flipping', 'Image changes are slices. A crop takes a range of rows and columns, and a flip reverses an axis. The sample builds a tiny image and applies both, so that you see the numbers move.', `
import numpy as np
img = np.arange(16, dtype=np.uint8).reshape(4, 4)
print(img[1:3, 1:3])
print(img[:, ::-1][0])
print("mean brightness:", img.mean(), "bytes:", img.nbytes)
`]],
        ['Create a 6 x 6 array, crop the middle 2 x 2 block and flip it up and down.', 'You print the block before and after the flip and the rows are in opposite order.'],
        [['How many bytes does a colour image of 640 x 480 pixels with 3 channels of 8 bits use?', 921600, 0, '640 * 480 * 3', 'Rows x columns x channels: 640 x 480 x 3 = 921,600 bytes.'],
         ['What does the shape (480, 640, 3) describe?', 'Height 480, width 640 and three colour channels', 'Width 480, height 640 and three frames in time', 'Three images of 480 pixels in a row', 'Numpy lists shape as rows, columns and then channels.'],
         ['What does img[:, ::-1] do?', 'It flips the image left to right', 'It flips the image top to bottom', 'It converts the image to grey values', 'The slice ::-1 reverses the column axis.']],
        { tools: T, skills: ['Arrays', 'Image basics'], example: 'A camera on a conveyor delivers 30 images a second of 1280 x 720 pixels in colour. That is about 83 MB per second before compression, which explains why vision systems care about image size.', resources: { 'numpy-tutorials': 'Learn array indexing and shapes', cs50p: 'Practise basic Python', 'openstax-python': 'Review Python basics' }, replaces: ['computer-vision-m1'] }),
      mod('colour-and-histograms', 'Colour, brightness and histograms', 'Most early mistakes in vision come from wrong colour assumptions, so you must know how a colour pixel becomes a grey value and how a histogram shows exposure.',
        ['Convert a colour pixel to grey with weights', 'Build a histogram of brightness', 'Explain why OpenCV stores colour in blue-green-red order'],
        { 'Greyscale': 'An image with one brightness value per pixel.', 'Histogram': 'A count of how many pixels fall into each brightness range.', 'Exposure': 'How much light the image holds, shown as too dark or too bright.' },
        [['From colour to grey', 'Grey brightness is a weighted sum of the channels, because the eye reacts most to green: 0.299 x red + 0.587 x green + 0.114 x blue. A pure green pixel gives about 150, a pure blue one only about 29. OpenCV orders the channels blue, green, red, which surprises many beginners when they show an image with another library.'],
         ['Reading a histogram', 'A histogram counts pixels per brightness bin. A peak near 0 means a very dark image, a peak near 255 an over-exposed one. Two clear peaks, for example dark text on a light page, suggest that a threshold can separate them.', `
import numpy as np
r, g, b = 200, 100, 50
print("grey:", round(0.299 * r + 0.587 * g + 0.114 * b, 1))
img = np.array([10, 12, 15, 200, 205, 210, 11, 13], dtype=np.uint8)
counts, edges = np.histogram(img, bins=[0, 64, 128, 192, 256])
print(counts)
`]],
        ['Make an array with one dark half and one bright half and print its histogram with four bins.', 'The counts show two filled bins and two empty ones.'],
        [['A pixel has red 200, green 100 and blue 50. What is its grey value (rounded to 1 decimal)?', 124.2, 0.1, '0.299 * 200 + 0.587 * 100 + 0.114 * 50', 'The weighted sum is 59.8 + 58.7 + 5.7 = 124.2.'],
         ['A histogram has almost all pixels in the lowest bin. What does this show?', 'The image is under-exposed', 'The image is over-exposed', 'The image has strong colours', 'Most pixels are near 0, so the image is very dark.'],
         ['Why can colours look wrong when an OpenCV image is shown by another library?', 'OpenCV orders channels as blue, green, red', 'OpenCV stores only grey images', 'Other libraries cannot show colour', 'The channel order differs between libraries, so red and blue swap.']],
        { tools: T, skills: ['Colour spaces', 'Histograms'], example: 'A photo of a document is too dark for text reading. Its histogram has no pixel above 90, so stretching the values to the full range makes the text readable.', resources: { 'opencv-tutorials': 'Practise colour conversion and histograms' } }),
      mod('dataset-basics', 'Labels, splits and box formats', 'A model can only be as good as its labelled data, and formats for boxes differ between tools, so mistakes in conversion are common and silent.',
        ['Convert a normalized centre box to pixel corners', 'Split a data set into training, validation and test parts', 'Check class balance'],
        { 'Bounding box': 'A rectangle that marks an object, given by corners or by centre and size.', 'Annotation': 'A label that a person adds to an image, such as a class or a box.', 'Class balance': 'How many examples each class has compared with the others.' },
        [['Two box formats', 'Many tools store a box as the normalized centre and size: cx, cy, w, h as fractions of the image size. Others use pixel corners x1, y1, x2, y2. To convert, multiply by the image size and use x1 = cx - w / 2 and x2 = cx + w / 2. Mistaking the formats shifts every box, and the model still trains, only badly.'],
         ['Split before you look', 'Split the data into training, validation and test sets before any experiment, and keep images from the same scene or the same patient together in one part. Check the class counts in each part, because a rare class may vanish from the test set.', `
W, H = 640, 480
cx, cy, w, h = 0.5, 0.5, 0.2, 0.4
x1, x2 = (cx - w / 2) * W, (cx + w / 2) * W
y1, y2 = (cy - h / 2) * H, (cy + h / 2) * H
print("corners:", x1, y1, x2, y2)
labels = ["ok"] * 90 + ["scratch"] * 10
print("share of scratch:", labels.count("scratch") / len(labels))
`]],
        ['Convert a box with cx 0.25, cy 0.75, w 0.1, h 0.2 on an image of 800 x 600 pixels to pixel corners.', 'The corners are (160, 360) and (240, 480).'],
        [['A box has normalized width 0.2 on an image 640 pixels wide. How many pixels wide is it?', 128, 0, '0.2 * 640', 'Width in pixels = 0.2 x 640 = 128.'],
         ['Why keep images of the same scene in one split?', 'Near-identical images in train and test inflate the score', 'It makes the files smaller', 'It balances the classes automatically', 'If similar images sit on both sides, the test score hides poor generalization.'],
         ['A defect class has 10 of 100 images. What can happen if the test set is chosen at random and small?', 'It may contain few or no defect images', 'The defect class becomes larger', 'The test score becomes more reliable', 'A rare class can be missing or tiny in a small random split.']],
        { tools: T, skills: ['Annotation formats', 'Data splits'], example: 'A team trains a detector with boxes in the wrong format and gets an accuracy of 3%. A conversion function with a unit test finds the swap in minutes.', resources: { cvat: 'Practise labelling images' } }),
    ]),
    lvl('You can find edges, separate objects from the background and measure their size in real units.', [
      mod('filters-edges', 'Filters and edges', 'Edges carry most of the shape information in an image, and filters are the first tool to find them.',
        ['Apply a mean filter and compute it by hand', 'Explain how a gradient filter finds an edge', 'Choose the kernel size for noise'],
        { 'Kernel': 'A small grid of weights that slides over an image.', 'Gradient': 'The change of brightness from one pixel to the next.', 'Blur': 'A filter that replaces each pixel by an average of its neighbours.' },
        [['Averaging and differences', 'A mean filter replaces each pixel by the average of the pixels around it and removes noise but also blurs edges. A gradient filter such as Sobel subtracts the left side from the right side and gives a large value where brightness changes. The filter answers both questions with the same operation, only the weights differ.'],
         ['An edge in numbers', 'The sample draws an image whose left half is dark and whose right half is bright, and applies a horizontal Sobel filter. The response is zero in flat areas and large at the border.', `
import numpy as np, cv2
img = np.zeros((6, 8), np.uint8); img[:, 4:] = 200
gx = cv2.Sobel(img, cv2.CV_64F, 1, 0, ksize=3)
print(gx[3].astype(int))
print("mean of 3x3 block:", np.mean([10, 20, 30, 40, 50, 60, 70, 80, 90]))
`]],
        ['Change the dark value to 50 and predict how the largest response changes before running.', 'The response is smaller in proportion to the step of 150 and you wrote the prediction first.'],
        [['A 3 x 3 block holds 10, 20, 30, 40, 50, 60, 70, 80 and 90. What is the mean filter output for the centre pixel?', 50, 0, '(10+20+30+40+50+60+70+80+90)/9', 'The average of the nine values is 450 / 9 = 50.'],
         ['Where is the response of a gradient filter largest?', 'At a sharp change in brightness', 'In large flat bright areas', 'In large flat dark areas', 'The filter subtracts neighbours, so flat areas give zero.'],
         ['What is the cost of a larger blur kernel?', 'Edges and small details are smeared', 'The image becomes darker overall', 'The number of colours rises', 'Averaging over a larger area removes noise but also detail.']],
        { tools: T, skills: ['Convolution filters', 'Edge detection'], example: 'A camera sees a metal edge in a factory. A Sobel filter finds the edge position with sub-pixel precision after the picture is blurred slightly to remove sensor noise.', resources: { 'opencv-tutorials': 'Apply filters and gradients in OpenCV', 'numpy-tutorials': 'Practise array operations' }, replaces: ['computer-vision-m2'] }),
      mod('threshold-morphology', 'Thresholds and morphology', 'Separating objects from the background with a threshold and cleaning the result is the cheapest and most reliable part of many industrial systems.',
        ['Apply a fixed and an automatic threshold', 'Remove specks with erosion and fill holes with dilation', 'Explain why changing light breaks a fixed threshold'],
        { 'Threshold': 'A brightness value that splits pixels into foreground and background.', 'Otsu method': 'A way to pick the threshold automatically from the histogram.', 'Morphology': 'Operations that grow or shrink shapes in a binary image.' },
        [['Threshold', 'A fixed threshold marks all pixels above a value as foreground. It works when the light is constant. Otsu picks the value that best separates two peaks in the histogram, so it adapts to brighter or darker images but fails when there is only one peak.'],
         ['Clean up', 'Erosion shrinks shapes and removes isolated specks of one or two pixels. Dilation grows shapes and fills small gaps. Applying erosion and then dilation is called opening, and it removes noise without changing large objects much.', `
import numpy as np, cv2
img = np.zeros((20, 20), np.uint8)
img[5:15, 5:15] = 200; img[1, 1] = 255            # a square and one noisy pixel
_, binary = cv2.threshold(img, 100, 255, cv2.THRESH_BINARY)
clean = cv2.morphologyEx(binary, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
print("pixels before:", int((binary > 0).sum()), "after:", int((clean > 0).sum()))
`]],
        ['Add a second noise pixel at position (18, 3) and check that opening removes it too.', 'The count after opening stays at 100.'],
        [['A square of 10 x 10 pixels is in the foreground. How many foreground pixels does it have?', 100, 0, '10 * 10', 'Area in pixels is width x height = 100.'],
         ['Why does a fixed threshold fail when the light changes?', 'Object and background brightness both shift', 'Objects become smaller in the picture', 'The kernel size changes by itself', 'The brightness levels move, so the fixed value no longer separates them.'],
         ['Which operation removes single-pixel noise without changing large shapes much?', 'Opening: erosion followed by dilation', 'Dilation followed by blurring', 'A higher threshold only', 'Erosion removes specks and dilation restores the size of what is left.']],
        { tools: T, skills: ['Thresholding', 'Morphology'], example: 'A packaging line checks for missing caps. A threshold finds the bright cap on a dark belt, opening removes dust, and the pixel count of the cap tells whether it is there.', resources: { 'opencv-tutorials': 'Practise threshold and morphology' } }),
      mod('contours-measure', 'Contours and real measurements', 'A vision system becomes useful when pixels turn into millimetres, so you need contours, a scale and a check of the result.',
        ['Find contours and compute area and perimeter', 'Convert pixels to millimetres with a known scale', 'State the accuracy limit of a measurement'],
        { 'Contour': 'The outline of a shape in a binary image.', 'Scale': 'The number of millimetres that one pixel stands for.', 'Measurement error': 'The difference between a measured and a true value.' },
        [['From pixels to units', 'A contour gives area in pixels and length of the outline in pixels. To get millimetres you need a scale, found by imaging an object of known size: a 50 mm ruler covering 100 pixels gives 0.5 mm per pixel. Areas scale with the square, so 2400 pixels become 2400 x 0.25 = 600 square millimetres.'],
         ['Limits', 'One pixel is the smallest step. With 0.5 mm per pixel you cannot claim a result better than about 0.5 mm, and an edge detected with an error of one pixel on both sides changes a width by 1 mm. Always state the limit with the result.', `
import numpy as np, cv2
img = np.zeros((100, 100), np.uint8)
cv2.rectangle(img, (20, 30), (79, 69), 255, -1)    # 60 x 40 pixels
cnts, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
area = cv2.contourArea(cnts[0]); mm_per_px = 0.5
print("area px:", area, "area mm2:", area * mm_per_px ** 2)
`]],
        ['Draw a circle of radius 20 and compare the contour area with pi x r squared.', 'The two values differ by less than 3% and you say why they are not identical.'],
        [['An object is 120 pixels wide and one pixel stands for 0.5 mm. How wide is it in mm?', 60, 0, '120 * 0.5', 'Width = 120 x 0.5 = 60 mm.'],
         ['The area is 2400 pixels at 0.5 mm per pixel. What is it in mm2?', 600, 0, '2400 * 0.5 * 0.5', 'Areas scale with the square: 2400 x 0.25 = 600 mm2.'],
         ['Why state a limit with every measurement?', 'One pixel sets the smallest reliable step', 'Pixels are always exact', 'Contours have no error', 'The pixel size and the edge position bound the accuracy.']],
        { tools: T, skills: ['Contours', 'Calibration scale'], example: 'A bakery checks the diameter of biscuits. The camera scale is found with a ruler, and any biscuit outside 60 plus or minus 2 mm is pushed out of the line.', resources: { 'opencv-tutorials': 'Find contours and measure shapes' } }),
    ], [
      proj('inspection-pipeline', 'A classical inspection pipeline', 'Build a program that measures parts on synthetic images, finds those out of tolerance and reports the error limit of the measurement.', 'Quality teams use such pipelines to check size and presence of parts before any deep model is considered.', ['Thresholding', 'Contours', 'Calibration', 'Testing'], ['python', 'jupyterlab'],
        ['Generate images: Create 50 synthetic images of rectangles with random sizes, noise and a brightness change.', 'Calibrate: Choose a scale in mm per pixel and write the conversion.', 'Segment: Use Otsu threshold and opening to find each part.', 'Measure: Compute width and height in millimetres with contours.', 'Decide: Mark parts outside a tolerance as failed.', 'Evaluate: Compare with the true sizes and report error and accuracy limit.'],
        ['The code', 'A table of true and measured sizes', 'A short report with the accuracy limit'], 'The mean error is within one pixel and every failed part is marked with its measured size.',
        [['Segmentation works under changed light', 25, 'Otsu and cleaning give the right shapes in dark and bright images.'], ['Measurements are correct', 30, 'Errors are below one pixel step.'], ['Tolerance decision is tested', 20, 'Pass and fail cases are checked.'], ['Report states limits', 25, 'The accuracy limit is computed from the scale.']],
        ['Forgetting that areas scale with the square', 'Using a fixed threshold for all images'], ['Add a perspective correction'], 'Publish the code and the table of errors; the stated limit shows engineering care.', 'Explain how pixels become millimetres and what limits the accuracy.', 'A computer with Python and OpenCV; no downloads needed.'),
    ]),
    lvl('You can relate pixels to the real world, match features between images and explain how a convolutional network classifies.', [
      mod('geometry-calibration', 'Geometry of a camera', 'To measure positions you must know how a point in the world lands on a pixel and how a camera is calibrated.',
        ['Project a 3D point to a pixel with the pinhole model', 'Explain focal length in pixels', 'Describe what calibration estimates'],
        { 'Pinhole model': 'A simple camera model where light passes through one point.', 'Focal length': 'The distance between the lens centre and the sensor, here measured in pixels.', 'Calibration': 'Finding the camera parameters from images of a known pattern.' },
        [['The pinhole formula', 'A point at sideways position X and distance Z lands at the pixel offset u = f x X / Z from the image centre, where f is the focal length in pixels. A point twice as far lands at half the offset, which is why far objects look small. Real lenses also bend lines, which calibration measures as distortion coefficients.'],
         ['Calibration', 'Calibration images show a chessboard from several angles. The program finds the corners, compares them with the known grid and solves for focal length, centre and distortion. The mean reprojection error, in pixels, tells how good the result is; a value below 0.5 pixels is usually fine.', `
f = 800.0
for X, Z in ((0.5, 4.0), (0.5, 8.0), (1.0, 4.0)):
    print(f"X={X} m, Z={Z} m -> offset {f * X / Z:.1f} px")
`]],
        ['Compute the pixel offset of a point at X = 0.3 m and Z = 6 m with f = 1000 pixels.', 'The offset is 50 pixels and you can say how it changes if Z doubles.'],
        [['f = 800 pixels, X = 0.5 m and Z = 4 m. What is the pixel offset from the centre?', 100, 0, '800 * 0.5 / 4', 'u = f x X / Z = 800 x 0.5 / 4 = 100 pixels.'],
         ['The distance of a point doubles. What happens to its offset?', 'It halves', 'It doubles', 'It stays the same', 'The offset is proportional to 1 / Z, so doubling Z halves it.'],
         ['What does calibration estimate?', 'Focal length, image centre and lens distortion', 'The brightness of the scene', 'The names of objects in the image', 'The camera parameters are found from images of a known pattern.']],
        { tools: T, skills: ['Camera model', 'Calibration'], example: 'A robot arm must pick parts seen by a camera. Calibration turns a pixel position into a position in millimetres on the table, and a check with a known point shows the error is under 1 mm.', resources: { 'opencv-tutorials': 'Follow the calibration tutorial', 'mml-book': 'Review the linear algebra behind projection' } }),
      mod('features-matching', 'Features and matching', 'Matching points between two images lets you align photos, track motion and find an object, and it shows what a feature is before deep learning.',
        ['Explain what makes a good feature point', 'Match points between two images', 'Estimate a shift from matches and reject outliers'],
        { 'Feature point': 'A place in an image that is easy to find again, such as a corner.', 'Descriptor': 'A list of numbers that describes the neighbourhood of a feature point.', 'Outlier': 'A match that does not agree with the others.' },
        [['What to look for', 'A flat patch looks like any other flat patch, and an edge can slide along itself. A corner, where brightness changes in two directions, can be located exactly. A descriptor records the surroundings of each corner, and matching compares descriptors between two images and pairs the most similar ones.'],
         ['Robust shift', 'Some matches are wrong, because similar patches occur in many places, so use the median of the shifts and not the mean. The sample moves a random texture by 12 pixels and checks that matching finds it.', `
import numpy as np, cv2
rng = np.random.default_rng(0)
a = (rng.random((200, 200)) * 255).astype(np.uint8)
a = cv2.GaussianBlur(a, (5, 5), 0); a = cv2.normalize(a, None, 0, 255, cv2.NORM_MINMAX)
b = np.roll(a, 12, axis=1)
orb = cv2.ORB_create(200)
ka, da = orb.detectAndCompute(a, None); kb, db = orb.detectAndCompute(b, None)
m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
dx = np.median([kb[x.trainIdx].pt[0] - ka[x.queryIdx].pt[0] for x in m])
print("found shift close to 12:", abs(dx - 12) < 1.5)
`]],
        ['Change the shift to 20 and check that the median still finds it.', 'The printed test is True for the new shift.'],
        [['Which place makes the best feature point?', 'A corner where brightness changes in two directions', 'A large flat white area', 'A long straight edge only', 'A corner can be located in both directions, unlike flat areas or lone edges.'],
         ['Matches show shifts 12, 12, 13, 12 and 90 pixels. What is the median?', 12, 0, '12', 'Sorted: 12, 12, 12, 13, 90. The middle value is 12.'],
         ['Why use the median and not the mean of shifts?', 'It is not distorted by wrong matches', 'It is faster to compute by a wide margin', 'It always gives a whole number', 'One outlier of 90 would pull the mean far from the true shift.']],
        { tools: T, skills: ['Feature matching', 'Robust estimation'], example: 'A phone stitches a panorama from overlapping photos. It matches feature points, finds the shift between photos with robust statistics and blends them.', resources: { 'opencv-tutorials': 'Try feature detection and matching' } }),
      mod('cnn-classification', 'Classify images with a convolutional network', 'Convolutional networks replaced hand-made features for most recognition tasks, and understanding their size and field of view helps you choose one.',
        ['Compute the receptive field of stacked convolutions', 'Explain why networks use pooling and many channels', 'Read a training curve for a classifier'],
        { 'Receptive field': 'The region of the input that influences one output value.', 'Feature hierarchy': 'Early layers find edges, later layers find parts and objects.', 'Validation accuracy': 'Accuracy on data that was not used for training.' },
        [['What the layers see', 'Each 3 x 3 convolution adds 2 pixels to the receptive field, so two layers see 5 x 5 and three layers see 7 x 7. Pooling doubles the growth afterwards. Early layers therefore respond to edges and textures, and deep layers respond to wholes such as a wheel or a face.'],
         ['Training signs', 'Compare training and validation accuracy after each pass. When training keeps improving and validation does not, the network memorises. More data, augmentation or a smaller model help; test them one at a time.', `
rf, jump = 1, 1
for kernel, stride in ((3, 1), (3, 1), (2, 2), (3, 1)):     # conv, conv, pool, conv
    rf += (kernel - 1) * jump
    jump *= stride
    print("receptive field:", rf)
`]],
        ['Add a second pooling step and compute the new receptive field by hand before running.', 'Your hand result matches the printed value.'],
        [['Three stacked 3 x 3 convolutions with stride 1. What is the receptive field in pixels?', 7, 0, '1 + 3 * 2', 'Each layer adds 2: 1 + 2 + 2 + 2 = 7.'],
         ['What do the first layers of an image network usually detect?', 'Edges and simple textures', 'Whole objects such as faces', 'The class label directly', 'Early layers see a small region, so they find simple patterns.'],
         ['Training accuracy is 99% and validation accuracy 82%. What is the first suspicion?', 'Overfitting to the training images', 'A learning rate of zero', 'A test set that is too clean', 'A large gap between the two accuracies shows memorising.']],
        { tools: ['python', 'google-colab'], skills: ['CNN understanding', 'Training curves'], example: 'A team classifies leaf photos into three diseases. The curves show overfitting after four passes, so they add flips and brightness changes and stop earlier.', resources: { 'cs231n-notes': 'Study convolutional networks in depth', 'pytorch-basics': 'Train a first network', d2l: 'Read the chapter on convolutions' } }),
    ]),
    lvl('You can train on small data with transfer learning, and measure detection and segmentation correctly.', [
      mod('augmentation-transfer', 'Augmentation and transfer learning', 'With a few hundred images, a pretrained model and sensible augmentation beat anything trained from scratch.',
        ['Choose augmentations that keep the label', 'Explain freezing layers and fine-tuning', 'Compute the size of an augmented data set'],
        { 'Augmentation': 'Creating changed copies of training images, such as flips or small rotations.', 'Label-preserving': 'A change after which the label is still correct.', 'Fine-tuning': 'Training a pretrained model further on your own data.' },
        [['Changes that keep the label', 'A flipped photo of a cat is still a cat, but a flipped digit 2 may no longer be a 2, and a flipped text is unreadable. Choose changes that match real variation: brightness for changing light, small rotations for hand-held cameras, crops for different distances. Apply them only to training images.'],
         ['Reuse a pretrained network', 'Keep the early layers, replace the last layer by one for your classes and train it first. Then unfreeze the last blocks with a small learning rate. The code count shows how few weights are trained in the first step.', `
images, per_image = 500, 4
print("training images with originals:", images * (1 + per_image))
head = 512 * 3 + 3
print("trainable weights in a 3-class head on 512 features:", head)
`]],
        ['List three augmentations for photos of parts on a belt and one that would harm.', 'The harmful one changes the label or hides the defect.'],
        [['500 images each get 4 augmented copies. How many training images are there with the originals?', 2500, 0, '500 * (1 + 4)', 'Each image gives 1 + 4 = 5 images, so 2500.'],
         ['Why apply augmentation only to training data?', 'Validation and test must stay a fair measure', 'Augmented images are too large', 'It would remove the labels', 'A test set that is changed no longer measures real performance.'],
         ['Which is a label-preserving augmentation for photos of animals?', 'A small brightness change', 'Cropping out the animal completely', 'Replacing the picture with noise', 'Brightness does not change what the animal is.']],
        { tools: ['python', 'google-colab'], skills: ['Augmentation', 'Transfer learning'], example: 'A farm has 300 photos of leaves. A pretrained model with flips and brightness changes reaches 92% on the validation images, where training from scratch stays near 60%.', resources: { torchvision: 'Use pretrained models and transforms', fastbook: 'Follow the transfer learning chapter', 'sklearn-pitfalls': 'Avoid leakage between splits' } }),
      mod('detection-metrics', 'Detection and its metrics', 'A detector must find where objects are and what they are, and its quality is measured with IoU, precision and recall, which you can compute by hand.',
        ['Compute IoU of two boxes', 'Apply non-maximum suppression', 'Compute precision and recall from counts'],
        { 'IoU': 'Intersection over union: the overlap of two boxes divided by their combined area.', 'Non-maximum suppression': 'A step that keeps the best box and removes boxes that overlap it too much.', 'Precision and recall': 'The share of detections that are right, and the share of objects that are found.' },
        [['IoU and NMS', 'IoU is the area where two boxes overlap divided by the area they cover together. A detection counts as correct if its IoU with a true box is above a threshold, often 0.5. A detector gives many overlapping boxes for one object, so NMS keeps the box with the highest score and removes others whose IoU with it is high.'],
         ['Counting', 'Precision is correct detections divided by all detections. Recall is correct detections divided by all true objects. A detector can trade one for the other by changing its score threshold.', `
def iou(a, b):
    x1, y1 = max(a[0], b[0]), max(a[1], b[1]); x2, y2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return inter / (area(a) + area(b) - inter)
print(round(iou((0, 0, 10, 10), (5, 5, 15, 15)), 4))
tp, fp, fn = 8, 2, 4
print("precision", tp / (tp + fp), "recall", round(tp / (tp + fn), 3))
`]],
        ['Write NMS for a list of boxes with scores and test it on three boxes where two overlap strongly.', 'Only the higher-scoring box of the overlapping pair remains.'],
        [['Boxes (0,0,10,10) and (5,5,15,15). What is the IoU (rounded to 2 decimals)?', 0.14, 0.005, '25 / (100 + 100 - 25)', 'The overlap is 25, the union is 175, so IoU = 0.143.'],
         ['A detector makes 10 detections, 8 of them correct. What is its precision?', 0.8, 0, '8 / 10', 'Precision = correct / all detections = 0.8.'],
         ['What does non-maximum suppression remove?', 'Duplicate boxes that overlap a better box', 'All boxes with low scores', 'Boxes that are too small', 'It keeps the best box for each object and drops overlapping duplicates.']],
        { tools: ['python', 'google-colab'], skills: ['Detection metrics', 'NMS'], example: 'A retail camera counts people. The detector finds 95 of 100 people (recall 0.95) but also reports 15 false boxes, so its precision is 0.86, and the threshold is raised to find a better balance.', resources: { ultralytics: 'Train and run a detector', supervision: 'Draw and count detections', 'hf-cv-course': 'Follow the detection unit' }, replaces: ['computer-vision-m3'] }),
      mod('segmentation-dice', 'Segmentation and the Dice score', 'Some tasks need the exact shape of an object, such as a tumour or a field, and these are judged by overlap of masks.',
        ['Explain semantic and instance segmentation', 'Compute Dice and IoU of two masks', 'Choose a metric for a small object'],
        { 'Mask': 'A binary image that marks the pixels of an object.', 'Dice score': 'Twice the overlap divided by the sum of the sizes of both masks.', 'Instance segmentation': 'Separate masks for each object of a class.' },
        [['Pixels instead of boxes', 'Semantic segmentation labels each pixel with a class, and instance segmentation also separates the individual objects. A mask is compared with the true mask by overlap. Dice equals 2 x overlap / (size of A + size of B), and it is more forgiving for small objects than IoU, but a model can reach a high pixel accuracy by labelling everything as background.'],
         ['Compute the overlap', 'Overlap is counted as the pixels that are one in both masks. The sample compares two small masks.', `
import numpy as np
a = np.zeros((10, 10), bool); a[2:8, 2:8] = True      # 36 pixels
b = np.zeros((10, 10), bool); b[3:9, 3:9] = True      # 36 pixels
inter = (a & b).sum()
print("Dice", round(2 * inter / (a.sum() + b.sum()), 3), "IoU", round(inter / (a | b).sum(), 3))
`]],
        ['Move mask b so that it does not overlap with a and check that Dice becomes 0.', 'The printed Dice and IoU are both zero.'],
        [['Masks of 100 and 120 pixels overlap in 80 pixels. What is the Dice score (rounded to 2 decimals)?', 0.73, 0.005, '2 * 80 / (100 + 120)', 'Dice = 160 / 220 = 0.727.'],
         ['Why is pixel accuracy misleading for a small tumour?', 'Labelling all pixels as background scores high', 'Pixel accuracy cannot be computed', 'Tumours have no pixels', 'When the object covers 1% of the image, an all-background answer is 99% accurate.'],
         ['What does instance segmentation add to semantic segmentation?', 'Separate masks for individual objects', 'A colour for each pixel', 'A faster algorithm', 'It tells apart two objects of the same class.']],
        { tools: ['python', 'google-colab'], skills: ['Segmentation', 'Overlap metrics'], example: 'A hospital tool outlines a lung nodule. The model reaches a pixel accuracy of 99.5%, but its Dice score is only 0.60, and the team trusts the second number.', resources: { monai: 'See medical segmentation tutorials', pydicom: 'Read medical image files', torchvision: 'Use segmentation models' } }),
    ], [
      proj('detect-and-segment', 'Detect and segment objects with honest metrics', 'Train a detector and a segmentation model on a small public data set, evaluate them by IoU, precision, recall and Dice and write an error analysis.', 'Vision engineers are asked for these evaluations before any model goes into a product.', ['Transfer learning', 'Detection metrics', 'Segmentation metrics', 'Error analysis'], ['python', 'google-colab'],
        ['Choose data: Pick a small public data set with boxes or masks and write its licence.', 'Split the data: Make train, validation and test sets by scene.', 'Baseline: Train a pretrained detector with the default settings and record results.', 'Metrics: Compute IoU, precision and recall by your own code for a sample of images.', 'Segmentation: Train or fine-tune a segmentation model and compute Dice.', 'Analyse: Show twenty errors and group them by cause.'],
        ['The notebook', 'A table of metrics', 'An error analysis of one page'], 'The metrics from your own code agree with the library, and the error analysis names the three most common causes.',
        [['Splits are clean', 20, 'No scene is shared between parts.'], ['Metrics are correct', 30, 'Own code matches the library.'], ['Models beat a baseline', 20, 'Both numbers are shown.'], ['Error analysis is specific', 30, 'Errors are grouped with examples.']],
        ['Tuning on the test set', 'Reporting only the best class'], ['Compare two model sizes'], 'Publish the notebook and the error analysis.', 'Explain IoU, NMS and the difference between precision and recall.', 'A free notebook environment with a GPU and a public data set with a licence that allows the use.'),
    ]),
    lvl('You can follow objects through video, estimate distance from two cameras and read text, and you know where transformers fit.', [
      mod('tracking-video', 'Tracking objects in video', 'Video adds time: a tracker links detections of the same object from frame to frame, and speed follows from the motion.',
        ['Match detections between frames by IoU', 'Compute speed from motion in pixels and the frame rate', 'Explain identity switches'],
        { 'Tracking': 'Keeping the same identity for an object over many frames.', 'Association': 'The step that links detections in one frame to tracks from the last frame.', 'Frame rate': 'The number of frames per second.' },
        [['Link, do not detect again', 'A simple tracker keeps the boxes of the last frame and links each new detection to the track with the highest IoU, if it is above a threshold. Unmatched detections start new tracks, and tracks without a match for several frames end. Two objects that cross can swap identities, which is a typical error.'],
         ['Speed', 'If an object moves 15 pixels per frame at 30 frames per second, it moves 450 pixels per second. With a known scale you convert this to metres per second. The sample links two boxes between frames.', `
def iou(a, b):
    x1, y1, x2, y2 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    i = max(0, x2 - x1) * max(0, y2 - y1)
    return i / ((a[2]-a[0])*(a[3]-a[1]) + (b[2]-b[0])*(b[3]-b[1]) - i)
tracks = {1: (10, 10, 50, 50), 2: (100, 100, 140, 140)}
detections = [(14, 12, 54, 52), (103, 98, 143, 138)]
for d in detections:
    best = max(tracks, key=lambda t: iou(tracks[t], d))
    print("detection", d, "-> track", best, round(iou(tracks[best], d), 2))
`]],
        ['Add a third detection far from both tracks and make the code start a new track for it.', 'The new detection gets a new identity and the others keep theirs.'],
        [['An object moves 15 pixels per frame at 30 frames per second. How many pixels per second is that?', 450, 0, '15 * 30', 'Speed = 15 x 30 = 450 pixels per second.'],
         ['What can happen when two tracked objects cross?', 'Their identities may be swapped', 'Both tracks are deleted by design', 'The frame rate doubles', 'The association may link a detection to the wrong track.'],
         ['What does a tracker do with a detection that matches no track?', 'It starts a new track', 'It deletes all other tracks', 'It changes the frame rate', 'An unmatched detection may be a new object.']],
        { tools: ['python', 'jupyterlab'], skills: ['Tracking', 'Video'], example: 'A traffic camera counts cars. The tracker gives each car an identity, and a car is counted once when it crosses a line, not in every frame.', resources: { supervision: 'Track and count objects in video', ultralytics: 'Use built-in tracking' } }),
      mod('depth-stereo', 'Depth from two cameras', 'Two cameras at a known distance give depth from the shift of an object between the images, which is a base of 3D vision.',
        ['Compute depth from disparity', 'Explain why depth error grows with distance', 'List situations where stereo fails'],
        { 'Disparity': 'The shift in pixels of an object between the left and the right image.', 'Baseline': 'The distance between the two cameras.', 'Depth': 'The distance from the camera to the object.' },
        [['Z = f x B / d', 'With focal length f in pixels, baseline B in metres and disparity d in pixels, the depth is Z = f x B / d. A near object has a large disparity and a far one a small disparity. A mistake of one pixel matters little for near objects and a lot for far ones, so stereo is accurate close by.'],
         ['Failure cases', 'Stereo needs texture. A white wall, glass or a repeating pattern gives wrong or missing matches. At night or in strong sun, cameras need more care. The sample shows how a one-pixel error changes the depth.', `
f, B = 700.0, 0.12
for d in (14, 13, 15):
    print("disparity", d, "-> depth", round(f * B / d, 2), "m")
`]],
        ['Compute the depth range for a disparity of 3 plus or minus 1 pixel.', 'The depth varies by a factor of two or more, and you explain why far points are unreliable.'],
        [['f = 700 pixels, B = 0.12 m and d = 14 pixels. What is the depth in metres?', 6, 0, '700 * 0.12 / 14', 'Z = 700 x 0.12 / 14 = 6 m.'],
         ['Why is stereo depth less accurate far away?', 'A small disparity error becomes a large depth error', 'Cameras cannot see far', 'The baseline shrinks with distance', 'Depth is inversely proportional to disparity, so small errors grow.'],
         ['Where does stereo matching often fail?', 'On a white wall without texture', 'On a brick wall with a clear pattern', 'On a street with many signs', 'Without texture there is nothing to match between the images.']],
        { tools: ['python', 'jupyterlab'], skills: ['Stereo vision', '3D geometry'], example: 'A warehouse robot uses a stereo camera with a 12 cm baseline. It sees pallets at 2 to 6 metres, and the depth error at 6 metres is about 0.4 metres per pixel of error.', resources: { 'opencv-tutorials': 'Try the stereo depth tutorial' } }),
      mod('ocr-transformers', 'Reading text and vision transformers', 'Text in images and modern transformer models change how many systems are built, but both are judged with simple error counts.',
        ['Describe the steps of an OCR pipeline', 'Compute a character error rate', 'Explain how a vision transformer cuts an image into patches'],
        { 'OCR': 'Optical character recognition: reading text from an image.', 'Character error rate': 'The number of edits needed to correct the text, divided by its length.', 'Patch': 'A small square piece of the image that a transformer treats like a word.' },
        [['OCR in steps', 'An OCR system finds the text regions, straightens and cleans them, reads the characters and then corrects the result with a dictionary or context. Quality is measured by the character error rate: the edits (insertions, deletions, substitutions) divided by the number of characters in the true text.'],
         ['Patches', 'A vision transformer cuts a 224 x 224 image into patches of 16 x 16 pixels. That gives 14 x 14 = 196 patches, each treated like a token. Attention then compares all patches, which gives context but costs memory.', `
def edits(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]
truth, read = "INVOICE 2041", "INV0ICE 2O41"
print("errors:", edits(truth, read), "CER:", round(edits(truth, read) / len(truth), 3))
print("patches:", (224 // 16) ** 2)
`]],
        ['Change the read text to have one more error and recompute the character error rate.', 'The rate rises by one divided by the text length.'],
        [['A text of 10 characters needs 2 edits to be corrected. What is the character error rate?', 0.2, 0, '2 / 10', 'CER = edits / length = 0.2.'],
         ['How many 16 x 16 patches does a 224 x 224 image give?', 196, 0, '(224 / 16) ** 2', '14 x 14 = 196 patches.'],
         ['Why can OCR be worse on photos than on scans?', 'Perspective, blur and light change the characters', 'Photos have no text', 'Scans contain more colours', 'Text in photos is skewed, blurred and unevenly lit.']],
        { tools: ['python', 'google-colab'], skills: ['OCR', 'Transformers for images'], example: 'A company reads delivery notes. Straightening the page before OCR reduces the character error rate from 8% to 3%, a bigger gain than a larger model.', resources: { 'transformers-docs': 'Use pretrained vision and text models', 'hf-cv-course': 'See the transformer units' } }),
    ]),
    lvl('You can put a model on a small device, judge the quality of labels and name the privacy and bias risks of a vision system.', [
      mod('edge-deployment', 'Deploy on a small device', 'A model that is accurate but too slow or too large is useless, so latency, size and accuracy must be measured together.',
        ['Convert latency to frames per second', 'Estimate model size after 8-bit quantization', 'Measure speed fairly with warm-up'],
        { 'Latency': 'The time one image needs from input to result.', 'Throughput': 'The number of images processed per second.', 'Warm-up': 'Early runs that are slower and are left out of the measurement.' },
        [['Budget first', 'Decide the budget before choosing the model: a conveyor camera at 25 frames per second allows 40 ms per image for the whole pipeline, including capture and drawing. FPS is 1000 divided by the latency in milliseconds. Model size in bytes is the number of parameters times the bytes per weight, which is 1 for 8-bit.'],
         ['Measure fairly', 'The first runs are slower because of caches and loading, so skip a few and take the median of many. Measure on the target device, not on your laptop, with the same input size and settings as in production.', `
import time, numpy as np
x = np.random.default_rng(0).random((256, 256))
def work(): return (x @ x).sum()
for _ in range(3): work()                       # warm-up
times = []
for _ in range(20):
    t = time.perf_counter(); work(); times.append((time.perf_counter() - t) * 1000)
print("median ms:", round(float(np.median(times)), 2), "-> FPS", round(1000 / float(np.median(times))))
print("5 million weights at 8 bits:", 5_000_000 / 1e6, "MB")
`]],
        ['Change the matrix size and watch how latency and FPS change.', 'You can describe the change and keep the warm-up and the median.'],
        [['A model needs 40 ms per image. How many frames per second can it process?', 25, 0, '1000 / 40', 'FPS = 1000 / latency in ms = 25.'],
         ['A model has 5 million weights stored in 8 bits. How many MB is that?', 5, 0, '5_000_000 * 1 / 1e6', 'One byte each: 5 million bytes = 5 MB.'],
         ['Why skip the first runs when timing a model?', 'They are slower because of loading and caches', 'They give the best result', 'They contain no data', 'Warm-up effects would distort the average speed.']],
        { tools: ['python', 'google-colab'], skills: ['Latency measurement', 'Model compression'], example: 'A drone must find a person within 100 ms. The team replaces a large detector by a small one with 8-bit weights and keeps recall above 0.9 at 30 frames per second.', resources: { ultralytics: 'See export and optimization options', 'pytorch-basics': 'Save and load models' }, replaces: ['computer-vision-m4'] }),
      mod('label-quality', 'Check the quality of labels', 'Wrong or inconsistent labels put a ceiling on every model, and agreement between annotators is a number you can measure.',
        ['Compute agreement between two annotators', 'Compute Cohen\'s kappa', 'Plan a review of unclear cases'],
        { 'Annotator agreement': 'How often two people give the same label to the same image.', 'Cohen kappa': 'Agreement corrected for the agreement expected by chance.', 'Label noise': 'Labels that are wrong or inconsistent.' },
        [['Agreement beats trust', 'Let two people label the same sample of 100 images and compare. Raw agreement can look high just by chance, so kappa subtracts the chance agreement: kappa = (observed - chance) / (1 - chance). Values above 0.8 are strong, and below 0.6 the label rules need clearer examples.'],
         ['Fix the rules, not only the labels', 'Disagreements point to unclear rules. Write the rule with examples of borderline cases, relabel the unclear group and measure again. Models trained on noisy labels learn the noise, and a model score above the annotator agreement is not trustworthy.', `
observed, chance = 0.85, 0.5
print("kappa:", round((observed - chance) / (1 - chance), 2))
`]],
        ['Compute kappa for observed agreement 0.9 and chance agreement 0.6.', 'The result is 0.75 and you call it good but not strong.'],
        [['Observed agreement is 0.85 and chance agreement 0.5. What is kappa?', 0.7, 0.01, '(0.85 - 0.5) / (1 - 0.5)', 'Kappa = 0.35 / 0.5 = 0.7.'],
         ['Why not use raw agreement alone?', 'Chance alone can produce high agreement', 'It is too hard to compute', 'It ignores the images', 'With few classes, random labelling still agrees often.'],
         ['Two annotators often disagree on one class. What is the best next step?', 'Clarify the rule with examples and relabel', 'Delete the class from the data', 'Train a bigger model on it', 'Disagreement usually means the rule is unclear.']],
        { tools: T, skills: ['Label quality', 'Annotation rules'], example: 'A project labels cracks in concrete. Two engineers agree on only 70% of images, so they write down what counts as a crack, and agreement rises before any model is trained.', resources: { cvat: 'Review and export annotations', 'sklearn-pitfalls': 'Avoid evaluation errors' } }),
      mod('privacy-bias', 'Privacy, bias and responsible use', 'Cameras record people, and error rates that look small become many false alarms at scale, so risks must be counted before deployment.',
        ['Compute the number of false alarms at scale', 'List privacy measures for camera systems', 'Evaluate a model separately for groups'],
        { 'False positive rate': 'The share of negative cases that are wrongly flagged.', 'Data minimisation': 'Collecting and keeping only what is needed.', 'Subgroup evaluation': 'Measuring accuracy separately for different groups of cases.' },
        [['Small rates, large numbers', 'A face system with a false positive rate of 0.1% sounds accurate, but among 100,000 people a day it flags 100 of them wrongly. Each of those people is affected. Report the rate with the number of people and decide what happens after an alarm, such as human review.'],
         ['Measures', 'Collect only what the task needs, blur or remove faces when identity is not required, store data for a short time and tell people that cameras are used, as laws and local rules ask. Test accuracy by group, such as light conditions or skin tone, and publish the results with the limits.', `
rate, people = 0.001, 100_000
print("wrong alarms per day:", rate * people)
groups = {"day": (980, 1000), "night": (840, 1000)}
for g, (ok, n) in groups.items(): print(g, ok / n)
`]],
        ['Write a one-page privacy note for a camera that counts people in a shop.', 'The note says what is stored, for how long, and that no identity is needed.'],
        [['A false positive rate of 0.1% is applied to 100,000 people a day. How many wrong alarms occur?', 100, 0, '0.001 * 100000', '0.001 x 100,000 = 100 people are flagged wrongly.'],
         ['What does data minimisation mean for a people-counting camera?', 'Store counts, not recognisable images', 'Store all images for ten years', 'Share images with other firms', 'Counts answer the question without keeping identities.'],
         ['Why evaluate accuracy by group?', 'An average can hide a group with high error', 'Groups make the average higher', 'It is needed for training', 'A model may work well in daylight and poorly at night or for some people.']],
        { tools: T, skills: ['Responsible AI', 'Privacy'], example: 'A city tests a camera for crowd counting. The team stores only counts, blurs faces at once and publishes the accuracy for day and night, which wins the trust of residents.', resources: { 'ms-ai': 'See the units on responsible AI' } }),
    ], [
      proj('vision-app-edge', 'A vision application on a small device', 'Build a complete application that reads a camera or a video file, detects objects, tracks or counts them, shows the result and runs within a stated speed budget on a small device or a limited laptop setting.', 'Companies need vision models that run in a product, so deployment skills are tested in interviews.', ['Detection', 'Tracking', 'Edge deployment', 'Measurement'], ['python', 'vscode'],
        ['Define the task: Write the task, the speed budget and the accuracy goal.', 'Choose the model: Pick a small pretrained detector and justify it.', 'Build the pipeline: Read frames, detect, track and draw results.', 'Measure speed: Record median latency and FPS after warm-up.', 'Compress: Reduce size or input resolution and measure what you lose.', 'Document: Write a model card with data, accuracy by condition and limits.'],
        ['The application code', 'A table of speed and accuracy', 'A model card and a privacy note'], 'The application meets the stated budget, and the table shows what each change cost in accuracy.',
        [['The pipeline works end to end', 25, 'Frames in, results out, without errors.'], ['Speed is measured correctly', 25, 'Warm-up, median and the target device are used.'], ['Trade-offs are measured', 25, 'Size, speed and accuracy are in one table.'], ['Documentation is honest', 25, 'Model card and privacy note state limits.']],
        ['Measuring on a different device than the target', 'Leaving out the privacy note'], ['Add a second camera'], 'Publish the code, the table and a short video with a note on privacy.', 'Explain how you chose the model and what you gave up for speed.', 'A video file or webcam, and a small machine or a laptop with limited threads.'),
    ]),
  ],
};
