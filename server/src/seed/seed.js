import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Bookmark from '../models/Bookmark.js';

// ==================== DU LIEU CAU HOI MAU (A1) ====================
const questions = [
  // ---------- Khai niem va quy tac giao thong ----------
  {
    content: 'Người điều khiển xe mô tô hai bánh có được phép sử dụng rượu, bia trước khi lái xe không?',
    options: ['Được phép nếu uống ít', 'Không được phép', 'Được phép ngoài khu vực đô thị'],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    isCritical: true,
    explanation: 'Nghiêm cấm điều khiển phương tiện khi trong máu hoặc hơi thở có nồng độ cồn. Đây là câu điểm liệt.',
  },
  {
    content: 'Hành vi giao xe cơ giới cho người không đủ điều kiện để điều khiển xe tham gia giao thông có bị nghiêm cấm hay không?',
    options: ['Không bị nghiêm cấm', 'Bị nghiêm cấm', 'Tùy từng trường hợp cụ thể'],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    isCritical: true,
    explanation: 'Giao xe cho người không đủ điều kiện điều khiển là hành vi bị nghiêm cấm.',
  },
  {
    content: 'Khi điều khiển xe mô tô, người lái xe có được buông cả hai tay hoặc đi xe bằng một bánh không?',
    options: ['Được phép khi đường vắng', 'Không được phép', 'Chỉ được phép khi biểu diễn'],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    isCritical: true,
    explanation: 'Buông cả hai tay, đi xe bằng một bánh là hành vi bị nghiêm cấm. Đây là câu điểm liệt.',
  },
  {
    content: '"Làn đường" là gì?',
    options: [
      'Là một phần của phần đường xe chạy được chia theo chiều dọc của đường, có đủ bề rộng cho xe chạy an toàn',
      'Là một phần của phần đường xe chạy được chia theo chiều ngang của đường',
      'Là phần đường dành riêng cho người đi bộ',
    ],
    correctIndex: 0,
    category: 'khai-niem-quy-tac',
    explanation: 'Làn đường được chia theo chiều dọc của đường, đủ bề rộng cho xe chạy an toàn.',
  },
  {
    content: 'Người tham gia giao thông phải đi như thế nào là đúng quy tắc giao thông?',
    options: [
      'Đi bên phải theo chiều đi của mình',
      'Đi đúng làn đường, phần đường quy định',
      'Chấp hành hệ thống báo hiệu đường bộ',
      'Tất cả các ý trên',
    ],
    correctIndex: 3,
    category: 'khai-niem-quy-tac',
    explanation: 'Người tham gia giao thông phải thực hiện đầy đủ cả ba quy tắc trên.',
  },
  {
    content: 'Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, người điều khiển phương tiện phải nhường đường như thế nào?',
    options: [
      'Phải nhường đường cho xe đi đến từ bên phải',
      'Xe báo hiệu xin đường trước được đi trước',
      'Phải nhường đường cho xe đi đến từ bên trái',
    ],
    correctIndex: 0,
    category: 'khai-niem-quy-tac',
    explanation: 'Tại nơi giao nhau không có vòng xuyến, nhường đường cho xe đến từ bên phải.',
  },
  {
    content: 'Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện phải cho xe đi như thế nào?',
    options: [
      'Cho xe đi trên bất kỳ làn đường nào',
      'Phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; khi chuyển làn phải có tín hiệu báo trước và phải bảo đảm an toàn',
      'Phải cho xe đi trong một làn đường, khi chuyển làn đường phải có tín hiệu báo trước, chú ý quan sát',
    ],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    explanation: 'Chỉ chuyển làn ở nơi cho phép, có tín hiệu báo trước và bảo đảm an toàn.',
  },
  {
    content: 'Người điều khiển xe mô tô hai bánh, xe gắn máy được phép chở tối đa mấy người?',
    options: [
      'Hai người, kể cả người lái',
      'Ngoài người lái xe chỉ được chở thêm một người ngồi phía sau và một trẻ em dưới 14 tuổi',
      'Ngoài người lái xe được chở thêm hai người lớn trong mọi trường hợp',
    ],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    explanation: 'Chỉ được chở một người, trừ trường hợp chở người bệnh đi cấp cứu, trẻ em dưới 14 tuổi, áp giải người phạm tội.',
  },
  {
    content: 'Khi điều khiển xe chạy trên đường, người lái xe phải mang theo các loại giấy tờ gì?',
    options: [
      'Chỉ cần giấy phép lái xe',
      'Giấy phép lái xe, đăng ký xe, giấy chứng nhận bảo hiểm trách nhiệm dân sự còn hiệu lực',
      'Chỉ cần đăng ký xe',
    ],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    explanation: 'Phải mang đầy đủ giấy phép lái xe, đăng ký xe và bảo hiểm trách nhiệm dân sự.',
  },
  {
    content: 'Tốc độ tối đa cho phép đối với xe máy chuyên dùng, xe gắn máy (kể cả xe máy điện) khi tham gia giao thông là bao nhiêu?',
    options: ['50 km/h', '40 km/h', '60 km/h'],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    explanation: 'Xe gắn máy, xe máy chuyên dùng không quá 40 km/h.',
  },
  {
    content: 'Người ngồi trên xe mô tô hai bánh, xe gắn máy khi tham gia giao thông có được mang, vác vật cồng kềnh không?',
    options: ['Được mang, vác tùy trường hợp', 'Không được mang, vác', 'Được mang, vác nhưng phải đảm bảo an toàn'],
    correctIndex: 1,
    category: 'khai-niem-quy-tac',
    isCritical: true,
    explanation: 'Người ngồi trên xe mô tô không được mang, vác vật cồng kềnh. Đây là câu điểm liệt.',
  },

  // ---------- Van hoa va dao duc lai xe ----------
  {
    content: 'Người lái xe cố tình không phân biệt làn đường, vạch phân làn, phóng nhanh, vượt ẩu, vượt đèn đỏ, đi vào đường cấm, đường một chiều được coi là hành vi nào trong các hành vi dưới đây?',
    options: [
      'Là bình thường',
      'Là thiếu văn hóa giao thông',
      'Là có văn hóa giao thông',
    ],
    correctIndex: 1,
    category: 'van-hoa-dao-duc',
    explanation: 'Các hành vi trên thể hiện sự thiếu văn hóa khi tham gia giao thông.',
  },
  {
    content: 'Khi gặp người bị tai nạn giao thông, người lái xe cần thực hiện hành vi nào dưới đây?',
    options: [
      'Bỏ đi vì sợ liên lụy',
      'Dừng lại, giúp đỡ, cứu chữa kịp thời và thông báo cho cơ quan chức năng',
      'Chỉ dừng lại xem',
    ],
    correctIndex: 1,
    category: 'van-hoa-dao-duc',
    explanation: 'Cứu giúp người bị tai nạn là trách nhiệm và đạo đức của người tham gia giao thông.',
  },
  {
    content: 'Người có văn hóa giao thông khi điều khiển xe cơ giới tham gia giao thông đường bộ phải đảm bảo các điều kiện gì?',
    options: [
      'Có giấy phép lái xe phù hợp; xe bảo đảm tiêu chuẩn kỹ thuật',
      'Tuân thủ quy tắc giao thông; có ý thức nhường nhịn, giúp đỡ người khác',
      'Cả hai ý trên',
    ],
    correctIndex: 2,
    category: 'van-hoa-dao-duc',
    explanation: 'Văn hóa giao thông bao gồm cả điều kiện pháp lý, kỹ thuật và ý thức ứng xử.',
  },
  {
    content: 'Trên đường đang xảy ra ùn tắc, những hành vi nào sau đây là thiếu văn hóa khi tham gia giao thông?',
    options: [
      'Bấm còi liên tục thúc giục các phương tiện phía trước',
      'Đi lên vỉa hè, tận dụng mọi khoảng trống để nhanh chóng thoát khỏi nơi ùn tắc',
      'Lấn sang trái đường cố gắng vượt lên xe khác',
      'Tất cả các ý trên',
    ],
    correctIndex: 3,
    category: 'van-hoa-dao-duc',
    explanation: 'Tất cả các hành vi trên đều thiếu văn hóa và làm tình trạng ùn tắc nghiêm trọng hơn.',
  },

  // ---------- Ky thuat lai xe ----------
  {
    content: 'Khi khởi hành xe mô tô số, người lái xe cần thực hiện các thao tác nào?',
    options: [
      'Vào số và tăng ga đột ngột',
      'Kiểm tra an toàn, bóp côn, vào số 1, nhả côn từ từ kết hợp tăng ga nhẹ nhàng',
      'Tăng ga trước rồi mới vào số',
    ],
    correctIndex: 1,
    category: 'ky-thuat-lai-xe',
    explanation: 'Khởi hành đúng kỹ thuật giúp xe không bị giật, chết máy và đảm bảo an toàn.',
  },
  {
    content: 'Khi điều khiển xe mô tô xuống dốc dài, người lái xe cần thực hiện các thao tác nào dưới đây để đảm bảo an toàn?',
    options: [
      'Tắt máy để tiết kiệm nhiên liệu',
      'Về số thấp, kết hợp phanh động cơ và phanh trước, phanh sau để giảm tốc độ',
      'Bóp chặt phanh trước liên tục',
    ],
    correctIndex: 1,
    category: 'ky-thuat-lai-xe',
    explanation: 'Xuống dốc dài phải về số thấp để tận dụng phanh động cơ, không tắt máy.',
  },
  {
    content: 'Khi điều khiển xe mô tô qua đường trơn trượt, người lái xe cần thực hiện thao tác nào?',
    options: [
      'Giữ tay lái ổn định, đi số thấp, tốc độ chậm, không phanh gấp',
      'Tăng tốc độ để nhanh chóng vượt qua',
      'Bóp mạnh phanh trước khi vào đoạn trơn',
    ],
    correctIndex: 0,
    category: 'ky-thuat-lai-xe',
    explanation: 'Đường trơn phải đi chậm, giữ lái ổn định, tránh phanh gấp gây trượt ngã.',
  },
  {
    content: 'Khi muốn vượt xe phía trước, người điều khiển xe mô tô phải làm gì?',
    options: [
      'Vượt ngay khi thấy khoảng trống',
      'Có tín hiệu báo trước, quan sát an toàn và vượt về bên trái xe chạy trước',
      'Bấm còi và vượt về bên phải',
    ],
    correctIndex: 1,
    category: 'ky-thuat-lai-xe',
    explanation: 'Vượt xe phải có tín hiệu, quan sát an toàn và vượt bên trái (trừ trường hợp được phép vượt phải).',
  },

  // ---------- Bien bao duong bo ----------
  {
    content: 'Biển báo hình tròn, nền màu xanh lam, hình vẽ màu trắng là loại biển báo gì?',
    options: ['Biển báo cấm', 'Biển báo nguy hiểm', 'Biển hiệu lệnh', 'Biển chỉ dẫn'],
    correctIndex: 2,
    category: 'bien-bao',
    explanation: 'Biển hiệu lệnh có dạng hình tròn, nền xanh lam, hình vẽ màu trắng.',
  },
  {
    content: 'Biển báo hình tam giác đều, viền đỏ, nền màu vàng, hình vẽ màu đen là loại biển báo gì?',
    options: ['Biển báo cấm', 'Biển báo nguy hiểm và cảnh báo', 'Biển hiệu lệnh', 'Biển chỉ dẫn'],
    correctIndex: 1,
    category: 'bien-bao',
    explanation: 'Biển báo nguy hiểm có dạng tam giác đều, viền đỏ, nền vàng, hình vẽ đen.',
  },
  {
    content: 'Biển báo hình tròn, viền đỏ, nền trắng, hình vẽ màu đen là loại biển báo gì?',
    options: ['Biển báo cấm', 'Biển báo nguy hiểm', 'Biển hiệu lệnh', 'Biển chỉ dẫn'],
    correctIndex: 0,
    category: 'bien-bao',
    explanation: 'Biển báo cấm có dạng hình tròn, viền đỏ, nền trắng, hình vẽ đen.',
  },
  {
    content: 'Gặp biển báo "Cấm đi ngược chiều" (hình tròn nền đỏ, gạch ngang trắng), người điều khiển xe mô tô phải làm gì?',
    options: [
      'Được phép đi vào nếu đường vắng',
      'Không được đi vào đường có đặt biển này',
      'Chỉ xe ô tô mới bị cấm',
    ],
    correctIndex: 1,
    category: 'bien-bao',
    isCritical: true,
    explanation: 'Biển cấm đi ngược chiều: mọi phương tiện không được đi vào. Đi ngược chiều là lỗi điểm liệt.',
  },
  {
    content: 'Khi gặp đèn tín hiệu màu vàng nhấp nháy, người điều khiển phương tiện phải làm gì?',
    options: [
      'Dừng lại chờ đèn xanh',
      'Được đi nhưng phải giảm tốc độ, chú ý quan sát, nhường đường cho người đi bộ qua đường',
      'Tăng tốc vượt qua nhanh',
    ],
    correctIndex: 1,
    category: 'bien-bao',
    explanation: 'Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc độ và chú ý quan sát.',
  },
  {
    content: 'Vạch kẻ đường màu vàng nét liền ở giữa đường có ý nghĩa gì?',
    options: [
      'Phân chia hai chiều xe chạy ngược nhau, xe không được lấn làn, không được đè lên vạch',
      'Phân chia các làn xe cùng chiều',
      'Được phép vượt xe khi cần thiết',
    ],
    correctIndex: 0,
    category: 'bien-bao',
    explanation: 'Vạch vàng nét liền phân chia hai chiều ngược nhau, cấm lấn làn và đè vạch.',
  },
  {
    content: 'Hiệu lệnh của người điều khiển giao thông có ý nghĩa như thế nào so với đèn tín hiệu và biển báo?',
    options: [
      'Phải chấp hành đèn tín hiệu trước',
      'Phải chấp hành hiệu lệnh của người điều khiển giao thông',
      'Phải chấp hành biển báo hiệu trước',
    ],
    correctIndex: 1,
    category: 'bien-bao',
    explanation: 'Hiệu lệnh của người điều khiển giao thông có hiệu lực cao nhất.',
  },

  // ---------- Sa hinh ----------
  {
    content: 'Xe nào được quyền đi trước trong trường hợp tại nơi giao nhau có xe ưu tiên (xe cứu hỏa đang làm nhiệm vụ)?',
    options: ['Xe mô tô đi đến từ bên phải', 'Xe cứu hỏa đang làm nhiệm vụ', 'Xe con đi thẳng'],
    correctIndex: 1,
    category: 'sa-hinh',
    explanation: 'Xe cứu hỏa đi làm nhiệm vụ là xe ưu tiên cao nhất.',
  },
  {
    content: 'Tại nơi giao nhau có vòng xuyến, thứ tự nhường đường được quy định như thế nào?',
    options: [
      'Nhường đường cho xe đi bên phải',
      'Nhường đường cho xe đi bên trái (xe đã vào trong vòng xuyến)',
      'Xe nào đến trước đi trước',
    ],
    correctIndex: 1,
    category: 'sa-hinh',
    explanation: 'Tại vòng xuyến phải nhường đường cho xe đi đến từ bên trái.',
  },
  {
    content: 'Khi rẽ trái tại nơi đường giao nhau, người điều khiển xe mô tô phải nhường đường cho các xe nào?',
    options: [
      'Xe đi ngược chiều đi thẳng và xe đi ngược chiều rẽ phải',
      'Không cần nhường xe nào',
      'Chỉ nhường xe ưu tiên',
    ],
    correctIndex: 0,
    category: 'sa-hinh',
    explanation: 'Xe rẽ trái phải nhường đường cho xe đi ngược chiều đi thẳng và rẽ phải.',
  },
  {
    content: 'Trên đường hẹp có dốc, xe nào phải nhường đường?',
    options: [
      'Xe đang lên dốc phải nhường cho xe đang xuống dốc',
      'Xe đang xuống dốc phải nhường cho xe đang lên dốc',
      'Xe nào đến trước đi trước',
    ],
    correctIndex: 1,
    category: 'sa-hinh',
    explanation: 'Nơi đường hẹp có dốc, xe xuống dốc phải nhường đường cho xe lên dốc.',
  },
  {
    content: 'Thứ tự các xe đi như thế nào là đúng quy tắc giao thông tại nơi giao nhau có báo hiệu đi theo vòng xuyến và có xe ưu tiên?',
    options: [
      'Xe ưu tiên đi trước, sau đó lần lượt theo quy tắc nhường đường tại vòng xuyến',
      'Các xe đi theo thứ tự đến trước đi trước',
      'Xe nào to hơn đi trước',
    ],
    correctIndex: 0,
    category: 'sa-hinh',
    explanation: 'Xe ưu tiên luôn được đi trước, các xe còn lại tuân theo quy tắc vòng xuyến.',
  },
];

// ==================== CHAY SEED ====================
const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Da ket noi MongoDB');

    await Question.deleteMany({});
    const inserted = await Question.insertMany(questions);
    console.log(`✅ Da them ${inserted.length} cau hoi`);

    const adminEmail = 'admin@fpt.edu.vn';
    const existed = await User.findOne({ email: adminEmail });
    if (!existed) {
      await User.create({
        username: 'Admin',
        email: adminEmail,
        password: '123456',
        role: 'admin',
      });
      console.log(`✅ Da tao tai khoan admin: ${adminEmail} / 123456`);
    } else {
      console.log('ℹ️ Tai khoan admin da ton tai');
    }

    // Tao san 1 tai khoan hoc vien (role user) de co du lieu bookmark demo
    const userEmail = 'user@fpt.edu.vn';
    let demoUser = await User.findOne({ email: userEmail });
    if (!demoUser) {
      demoUser = await User.create({
        username: 'Học viên',
        email: userEmail,
        password: '123456',
        role: 'user',
      });
      console.log(`✅ Da tao tai khoan hoc vien: ${userEmail} / 123456`);
    } else {
      console.log('ℹ️ Tai khoan hoc vien da ton tai');
    }

    // Danh dau san cau hoi dau tien cua moi chu de cho hoc vien
    await Bookmark.deleteMany({ user: demoUser._id });
    const seenCategory = new Set();
    const bookmarkQuestions = inserted.filter((q) => {
      if (seenCategory.has(q.category)) return false;
      seenCategory.add(q.category);
      return true;
    });
    await Bookmark.insertMany(
      bookmarkQuestions.map((q) => ({ user: demoUser._id, question: q._id }))
    );
    console.log(`✅ Da danh dau san ${bookmarkQuestions.length} cau hoi cho hoc vien`);

    console.log('🎉 Seed hoan tat!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed loi:', error);
    process.exit(1);
  }
};

seed();
