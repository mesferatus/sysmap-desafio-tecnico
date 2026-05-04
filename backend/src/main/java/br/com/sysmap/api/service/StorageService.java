package br.com.sysmap.api.service;

import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.S3Object;
import com.amazonaws.services.s3.model.ObjectMetadata;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.exception.BusinessException;
import java.io.IOException;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class StorageService {

    private final AmazonS3 amazonS3;

    @Value("${localstack.endpoint}")
    private String endpoint;

    public String uploadFile(MultipartFile file, String bucketName) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("A imagem deve ser um arquivo PNG ou JPG.");
        }

        String contentType = file.getContentType();
        if (!"image/png".equals(contentType) && !"image/jpeg".equals(contentType)) {
            throw new BusinessException("A imagem deve ser um arquivo PNG ou JPG.");
        }

        String extension = "image/png".equals(contentType) ? ".png" : ".jpg";
        String filename = UUID.randomUUID() + extension;

        ObjectMetadata metadata = new ObjectMetadata();
        metadata.setContentLength(file.getSize());
        metadata.setContentType(contentType);

        try {
            amazonS3.putObject(bucketName, filename, file.getInputStream(), metadata);
        } catch (IOException exception) {
            throw new BusinessException("A imagem deve ser um arquivo PNG ou JPG.");
        }

        return endpoint + "/" + bucketName + "/" + filename;
    }

    public ResponseEntity<byte[]> getImage(String fileName) {
        String bucketName = resolveBucket(fileName);

        try (S3Object object = amazonS3.getObject(bucketName, fileName)) {
            byte[] content = object.getObjectContent().readAllBytes();
            String contentType = object.getObjectMetadata().getContentType();
            MediaType mediaType = contentType == null
                ? MediaType.APPLICATION_OCTET_STREAM
                : MediaType.parseMediaType(contentType);

            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                .cacheControl(CacheControl.noCache())
                .contentType(mediaType)
                .body(content);
        } catch (IOException exception) {
            throw new BusinessException("Erro inesperado.");
        }
    }

    private String resolveBucket(String fileName) {
        if (amazonS3.doesObjectExist("activity-images", fileName)) {
            return "activity-images";
        }
        if (amazonS3.doesObjectExist("user-avatars", fileName)) {
            return "user-avatars";
        }
        throw new NotFoundException("Imagem não encontrada.");
    }
}

