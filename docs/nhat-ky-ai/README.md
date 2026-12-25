# Nhật ký sử dụng AI (CV-15)

Mỗi file gồm: prompt đã dùng, mã nguồn do AI đề xuất, phần giữ lại, chỉnh sửa hoặc loại bỏ, kết quả kiểm thử, đánh giá và phê duyệt.

| Phần mã | Người dùng AI | Công cụ | Nhật ký | Phê duyệt |
| - | - | - | - | - |
| FN-01, FN-02, FN-03 | Phạm Võ Khánh Hà | Claude Code (Claude Opus 5.6) | [FN01_FN02_FN03.md](FN01_FN02_FN03.md) | Hưng, Khang đã duyệt |
| FN-04, FN-05 | Phạm Võ Khánh Hà | Claude Code (Claude Opus 5.5, 5.6) | [FN04_FN05.md](FN04_FN05.md) | Bảo đã duyệt |

## Đánh giá

- **Hữu ích:** dựng nhanh đủ các tầng theo đặc tả, kèm test cho các tình huống dễ bỏ sót như ghi đồng thời, gửi lặp và ROLLBACK.
- **Hạn chế:** bản đầu của FN-04, FN-05 để rò rỉ mức cô lập SNAPSHOT trên kết nối dùng chung, đặt tên chưa đúng guideline và có component quá dài. Các lỗi này đã được sửa sau khi rà soát lại.
- **Bài học:** test giả lập chưa đủ, cần chạy trên SQL Server thật để kiểm chứng khóa và giao dịch.
